// const TerserPlugin = require("terser-webpack-plugin");
const fs = require("fs-extra");
const path = require("path");

module.exports = () => {
  return {
    optimization: {
      minimizer: [
        /*
        new TerserPlugin({
          terserOptions: {
            mangle: false,
            compress: {
              drop_console: branch === "master" || branch === "origin/master" || branch === "HEAD",
            },
          },
          extractComments: {
            condition: false,
            banner: false,
          },
        }),
        */
      ],
    },
  };
};
