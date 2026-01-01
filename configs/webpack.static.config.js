const { merge } = require("webpack-merge");

const getAllRelatedConfigs = require("./get-all-related-configs.js");

module.exports = (options) => {
const optionsConfig = require(`./${options.project}-options.json`);
  const configs = getAllRelatedConfigs(optionsConfig).map(config => (typeof config === "function" ? config(optionsConfig) : config));

  const config = merge(configs);
  return config;
};
