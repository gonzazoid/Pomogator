module.exports = (options) => {

  const contentScriptPath = `./src/content-script/index.ts`;
  const backgroundScriptPath = `./src/background-script/index.ts`;
  const popupScriptPath = `./src/popup-script/index.js`;
  const optionsScriptPath = "./src/options-script/index.js";
  return {
    entry: {
      content_script: [contentScriptPath],
      background_script: [backgroundScriptPath],
      popup_script: [popupScriptPath],
      options_script: [optionsScriptPath],
    },
    output: { filename: "[name].js" },
  };
};
