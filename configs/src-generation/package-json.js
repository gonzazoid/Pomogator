const packageJson = require("../../package.json");

module.exports = options => () => {
  const {
    extType,
  } = options;
  packageJson.scripts = { build: `webpack --mode=production --progress --config configs/webpack.static.config.js --env formula=${extType}` };
  packageJson.repository = undefined;
  const src = JSON.stringify(packageJson, null, 4);
  return {
    name: "package.json",
    src,
  };
};
