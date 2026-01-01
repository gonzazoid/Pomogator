// const webpack = require("webpack");
const fs = require("fs-extra");

module.exports = class GeneratedFilePlugin {
  constructor(pluginName, contentGenerator) {
    this.pluginName = pluginName;
    this.contentGenerator = contentGenerator;
  }

  apply(compiler) {
    compiler.hooks.environment.tap(this.pluginName, () => {
      const generatedContent = this.contentGenerator();

      const addFile = (fileDesc) => {
        const { name: fileName, src } = fileDesc;
        fs.outputFileSync(fileName, src);
      };

      if (Array.isArray(generatedContent)) generatedContent.forEach(addFile);
      else addFile(generatedContent);
    });
  }
};
