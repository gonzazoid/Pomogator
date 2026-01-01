const webpack = require("webpack");

module.exports = class AssetPlugin {
  constructor(pluginName, contentGenerator) {
    this.pluginName = pluginName;
    this.contentGenerator = contentGenerator;
  }

  apply(compiler) {
    compiler.hooks.compilation.tap(this.pluginName, (compilation) => {
      compilation.hooks.needAdditionalPass.tap(this.pluginName, () => false);
      const generatedAssets = this.contentGenerator();

      compilation.hooks.processAssets.tap(
        {
          name: this.pluginName,
          stage: compilation.PROCESS_ASSETS_STAGE_DERIVED, // see below for more stages
          additionalAssets: true,
        },
        () => {
          const addAsset = (asset) => {
            const { name: assetName, src: assetSrc } = asset;
            compilation.emitAsset(
              assetName,
              new webpack.sources.RawSource(assetSrc),
            );
          };
          if (Array.isArray(generatedAssets)) generatedAssets.forEach(addAsset);
          else addAsset(generatedAssets);
        },
      );
    });
  }
};
