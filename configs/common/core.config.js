const fs = require("fs-extra");
const path = require("path");
const webpack = require("webpack");
const ESLintPlugin = require("eslint-webpack-plugin");
// const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

module.exports = (options) => {
  const {
    mode,
  } = options;
  console.log("OPTIONS!!!", options);
  const outputPath = path.resolve(__dirname, `../../build/ext/`);

  const config = {
    stats: { excludeModules: false, exclude: undefined, modules: true },
    devtool: mode === "development" ? "cheap-module-source-map" : false,
    context: path.resolve("./"),
    output: {
      path: outputPath,
      pathinfo: true,
    },
    module: {
      rules: [
        { test: /\.jsx$/, exclude: [/node_modules/], use: ["babel-loader"] },
        {
          test: /\.tsx?$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /assets\/inject-scripts/i,
          type: "asset/source",
        },
        {
          test: /\.css$/i,
          use: ["style-loader", "css-loader"],
        },
      ],
    },
    performance: {
      maxEntrypointSize: 536870912,
      maxAssetSize: 536870912,
    },
    plugins: [
      new webpack.DefinePlugin({
        BACKEND_DOMAIN: `"${options.backendDomain}"`,
      }),
      new ESLintPlugin({
        extensions: [".ts", ".js", ".jsx"],
        overrideConfigFile: path.resolve(__dirname, `../../.eslintrc.json`)
      }),
    ],
  };

  if (mode === "development") {
    // config.plugins.push(new BundleAnalyzerPlugin({ analyzerMode: "static" }));
  }
  return config;
};
