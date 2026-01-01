const fs = require("fs");
const { merge } = require("webpack-merge");
const generateCodeConfig = require("./webpack.generate.code.config");

module.exports = (env, options) => {
  if (!options.project) options.project = "ext";
  const getOptionsForBuild = require("./utils/get-options-for-build");
  const optionsConfig = getOptionsForBuild(options);
  fs.writeFileSync(`./configs/${options.project}-options.json`, JSON.stringify(optionsConfig, null, "  "));

  const staticConfig = require("./webpack.static.config")(options);

  const config = merge(staticConfig, generateCodeConfig(optionsConfig));
  return config;
};
