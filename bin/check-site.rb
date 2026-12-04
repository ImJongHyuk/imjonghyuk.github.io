require 'nokogiri'
require 'pathname'
require 'uri'
require 'yaml'

output = Pathname.new(ARGV.fetch(0, '_site')).realpath
config = YAML.safe_load_file('_config.yml', aliases: true)
origin = URI(config.fetch('url'))
prefix = config['baseurl'].to_s.chomp('/')
errors = []
internal = {}

def same_origin?(left, right)
  left.scheme == right.scheme && left.host == right.host && left.port == right.port
end

path_for = lambda do |url|
  next unless same_origin?(url, origin)

  path = URI::DEFAULT_PARSER.unescape(url.path)
  next unless prefix.empty? || path == prefix || path.start_with?(prefix + '/')

  file = output.join(path.delete_prefix(prefix).delete_prefix('/')).cleanpath
  next unless file.to_s.start_with?(output.to_s + '/') || file == output

  file.directory? ? file.join('index.html') : file
end

check_link = lambda do |value, page_url, source|
  next if value.nil? || value.empty? || value.start_with?('data:')

  url = URI.join(page_url, URI::DEFAULT_PARSER.escape(value, /[^\x21-\x7E]/))
  next unless same_origin?(url, origin)

  file = path_for.call(url)
  internal[url.path] = true
  errors << "#{source} references missing #{value}" unless file&.file?
rescue URI::InvalidURIError
  errors << "#{source} references invalid URL #{value.inspect}"
end

posts = %w[/blog/2025/talk0/ /blog/2025/talk1/]
indexed_routes = %w[/ /cv/ /publications/ /projects/ /repositories/ /blog/] + posts
required = indexed_routes + %w[/feed.xml /sitemap.xml /404.html]
required.each do |route|
  file = path_for.call(URI.join(origin, prefix + route))
  errors << "Missing required route #{route}" unless file&.file?
end
%w[assets/json/resume.json assets/pdf/example_pdf.pdf assets/jupyter/blog.ipynb.html].each do |path|
  errors << "Unexpected public file #{path}" if output.join(path).exist?
end

pages = output.glob('**/*.html')
pages.each do |file|
  source = file.relative_path_from(output).to_s
  page_url = URI.join(origin, prefix + '/' + source.sub(/(?:\A|\/)index\.html\z/, '/').delete_prefix('/'))
  page = Nokogiri::HTML(file.read)

  page.css('a[href], link[href], script[src], img[src], source[src], iframe[src], audio[src], video[src]').each do |node|
    check_link.call(node['href'] || node['src'], page_url, source)
  end
  page.css('img[srcset], source[srcset]').each do |node|
    next if node['srcset'].start_with?('data:')

    node['srcset'].split(',').each { |entry| check_link.call(entry.split.first, page_url, source) }
  end
  page.css('meta[property="og:image"], meta[name="twitter:image"]').each do |node|
    check_link.call(node['content'], page_url, source)
    errors << "#{source} has a non-HTTPS share image" unless node['content']&.start_with?('https://')
  end
end

internal.keys.grep(/\.css\z/).each do |path|
  stylesheet_url = URI.join(origin, path)
  stylesheet = path_for.call(stylesheet_url)
  next unless stylesheet&.file?

  stylesheet.read.scan(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/i).each do |parts|
    check_link.call(parts.compact.first, stylesheet_url, path)
  end
end

if output.join('sitemap.xml').file?
  sitemap = Nokogiri::XML(output.join('sitemap.xml').read) { |parse| parse.strict.nonet }
  sitemap.remove_namespaces!
  indexed = sitemap.xpath('/urlset/url/loc').map(&:text)
  indexed.each { |url| check_link.call(url, origin, 'sitemap.xml') }
  indexed_routes.each do |route|
    errors << "Missing sitemap URL #{route}" unless indexed.include?(URI.join(origin, prefix + route).to_s)
  end
end

if output.join('feed.xml').file?
  feed = Nokogiri::XML(output.join('feed.xml').read) { |parse| parse.strict.nonet }
  feed.remove_namespaces!
  entries = feed.xpath('/feed/entry/link[@rel="alternate"]/@href').map(&:value)
  entries.each { |url| check_link.call(url, origin, 'feed.xml') }
  posts.each do |route|
    errors << "Missing feed entry #{route}" unless entries.include?(URI.join(origin, prefix + route).to_s)
  end
end

abort errors.uniq.sort.join("\n") unless errors.empty?
puts "Verified #{pages.size} HTML pages and #{internal.size} internal paths, including the sitemap and RSS feed."
