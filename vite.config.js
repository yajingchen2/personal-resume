import { defineConfig } from "vite";

// Local previews remain at /; Pages builds supply the repository subdirectory.
const base = process.env.GITHUB_PAGES_BASE || "/";

export default defineConfig({
  base,
  plugins: [{
    name: "portfolio-public-asset-base",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (base === "/" || !/\.[cm]?[jt]sx?(?:\?|$)/.test(id) || id.includes("node_modules")) return null;
      // Vite rewrites CSS and HTML URLs; these are runtime JS/JSX asset strings.
      return { code: code.replace(/(["'`])\/assets\//g, `$1${base}assets/`), map: null };
    },
  }],
});
