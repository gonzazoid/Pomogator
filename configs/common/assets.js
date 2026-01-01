const fs = require("fs");
const CopyPlugin = require("copy-webpack-plugin");
const assetsList = require("../plugins/assets-list-helper");

module.exports = (options) => {
  const {
    mode,
  } = options;

  const ignore = ["**/.DS_Store"];

  const tracer = ({ absoluteFilename }) => {
    assetsList.push(absoluteFilename);
    return {};
  };

  const assets = [
    {
      from: "./src/assets",
      to: "./",
      globOptions: { ignore },
      info: tracer,
    },
  ];

  return ({
    plugins: [
      new CopyPlugin({ patterns: assets }),
    ],
  });
};
