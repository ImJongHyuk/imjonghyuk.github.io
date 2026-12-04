const fs = require("node:fs");
const path = require("node:path");

const modules = path.join(__dirname, "..", "node_modules");
const output = path.join(__dirname, "..", "assets", "vendor");

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(path.join(output, "files"), { recursive: true });
fs.mkdirSync(path.join(output, "css"), { recursive: true });

for (const [pkg, script, license, label] of [
  ["jquery", "dist/jquery.min.js", "LICENSE.txt", "jquery"],
  ["mdbootstrap", "js/mdb.min.js", "license.txt", "mdbootstrap"],
  ["medium-zoom", "dist/medium-zoom.min.js", "LICENSE", "medium-zoom"],
]) {
  const source = fs.readFileSync(path.join(modules, pkg, script), "utf8");
  const withoutSourceMap = source.replace(/\n\/\/# sourceMappingURL=[^\n]*(\n|$)$/, "\n");
  fs.writeFileSync(path.join(output, path.basename(script)), withoutSourceMap);
  fs.copyFileSync(path.join(modules, pkg, license), path.join(output, `${label}-LICENSE.txt`));
}

const mdb = path.join(modules, "mdbootstrap");
const mdbStyles = fs.readFileSync(path.join(mdb, "css", "mdb.min.css"), "utf8").replace(/\/\*# sourceMappingURL=.*?\*\//g, "");
fs.writeFileSync(path.join(output, "css", "mdb.min.css"), mdbStyles);
for (const directory of ["overlays", "svg"]) {
  fs.cpSync(path.join(mdb, "img", directory), path.join(output, "img", directory), { recursive: true });
}

const roboto = path.join(modules, "@fontsource", "roboto");
const styles = [];
for (const weight of [300, 400, 500, 700]) {
  styles.push(fs.readFileSync(path.join(roboto, `latin-${weight}.css`), "utf8"));
  for (const extension of ["woff", "woff2"]) {
    const font = `roboto-latin-${weight}-normal.${extension}`;
    fs.copyFileSync(path.join(roboto, "files", font), path.join(output, "files", font));
  }
}
fs.writeFileSync(path.join(output, "roboto.css"), styles.join("\n"));
fs.copyFileSync(path.join(roboto, "LICENSE"), path.join(output, "roboto-LICENSE.txt"));

const iconStyles = [];
for (const filename of ["fontawesome", "brands", "solid", "regular"]) {
  iconStyles.push(fs.readFileSync(path.join(modules, "@fortawesome", "fontawesome-free", "css", `${filename}.min.css`), "utf8"));
}
for (const filename of ["tabler-icons", "tabler-icons-filled", "tabler-icons-outline"]) {
  const css = fs.readFileSync(path.join(modules, "@tabler", "icons-webfont", "dist", `${filename}.min.css`), "utf8");
  iconStyles.push(css.replaceAll('url("./fonts/', 'url("../fonts/').replace(/\/\*# sourceMappingURL=.*?\*\//g, ""));
}
fs.writeFileSync(path.join(__dirname, "..", "_sass", "vendor-icons.css"), iconStyles.join("\n"));
