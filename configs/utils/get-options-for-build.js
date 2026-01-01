const fs = require("fs");

const envOptions = { }

module.exports = (options) => {

  const extEnv = {
    build: options.env.build,
    project: options.project,
    platform: options.env.platform || "desktop",
  };

  if (extEnv.build === "production") {
    extEnv.backendDomain = "gonzazoid.com";
  } else {
    extEnv.backendDomain = "192.168.0.100";
  }

  const optionsConfig = { ...envOptions, ...extEnv };
  // console.log("ENV CONFIG!!!", optionsConfig);
  return optionsConfig;
};
