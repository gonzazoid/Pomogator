const path = require("path");

module.exports = (options) => {
  return ({
    resolve: {
      modules: ["node_modules", "src"],
      mainFiles: ["index"],
      extensions: [".ts", ".js", ".jsx", ".css"],
      alias: {
        src: path.resolve(__dirname, "../../src"),
        generated: path.join(path.resolve(__dirname, "../../src"), "generated", options.project),
        back: path.resolve(__dirname, "../../src/background-script"),
        content: path.resolve(__dirname, "../../src/content-script"),
        popup: path.resolve(__dirname, "../../src/popup-script"),
        widget: path.resolve(__dirname, "../../src/popup-script/widget"),
      },
      fallback: {
        crypto: false,
        path: false,
      },
    },
  })
};
