FROM node:24.23.0-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS node
FROM ruby:3.4.13-bookworm@sha256:9d047dfbfd4d94305e66bcb5317d58af0ac6b8b77f892d497c728e45c0e0afba

COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && apt-get update \
    && apt-get install -y --no-install-recommends imagemagick webp \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /srv/jekyll
COPY .ruby-version .node-version .npmrc Gemfile Gemfile.lock package.json package-lock.json ./
RUN test "$(ruby -e 'print RUBY_VERSION')" = "$(cat .ruby-version)" \
    && test "$(node -p 'process.versions.node')" = "$(cat .node-version)" \
    && gem install bundler -v "$(awk '/^BUNDLED WITH$/{getline; print $1}' Gemfile.lock)" --no-document \
    && BUNDLE_FROZEN=true bundle install \
    && npm ci

EXPOSE 4000
CMD ["npm", "run", "serve", "--", "--host", "0.0.0.0"]
