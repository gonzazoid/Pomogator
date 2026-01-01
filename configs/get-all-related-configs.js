const core = require("./common/core.config");
const aliases = require("./common/aliases.js");
const entryPointsConfig = require("./common/entry-points.config");
const minificationConfig = require("./common/minification");
const assets = require("./common/assets");
const zip = require("./common/zip");

module.exports = (options) => {
  const configs = [core, aliases, assets, entryPointsConfig, minificationConfig, zip];
  return configs;
};
