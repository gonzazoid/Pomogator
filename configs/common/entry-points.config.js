module.exports = (options) => {

  const contentScriptPath = `./src/content-script/index.ts`;
  const backgroundScriptPath = `./src/background-script/index.ts`;
  const popupScriptPath = `./src/popup-script/index-${options.platform}.js`;
  return {
    entry: {
      content_script: [contentScriptPath],
      background_script: [backgroundScriptPath],
      popup_script: [popupScriptPath],
    },
    output: { filename: "[name].js" },
  };
};
