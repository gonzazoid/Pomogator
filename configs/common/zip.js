const ZipPlugin = require("zip-webpack-plugin");

module.exports = (options) => {

  return {
    plugins: [
      new ZipPlugin({
        path: "../",
        filename: `ext.zip`,
        // OPTIONAL: see https://github.com/thejoshwolfe/yazl#endoptions-finalsizecallback
        zipOptions: {
          forceZip64Format: false,
        },
      }),
    ],
  };
};
