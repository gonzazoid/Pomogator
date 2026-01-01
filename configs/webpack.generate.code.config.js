const GeneratedFilePlugin = require("./plugins/generated-file-plugin");
const getStoreKeysListGenerator = require("./src-generation/store");

module.exports = (options) => {
  const { extType, dist } = options;

  const config = {
    plugins: [
      new GeneratedFilePlugin("store", getStoreKeysListGenerator(options)),
    ],
  };

  return config;
};
