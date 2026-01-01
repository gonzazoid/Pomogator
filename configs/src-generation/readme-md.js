const readmeText = (
  `For the sake of reproducibility please use only specified product versions:
  * node v16.8.0
  * npm v7.22.0
  You can use nvm for handling node version [install nvm](https://github.com/nvm-sh/nvm)
  After installation do:
  \`\`\`
  nvm install 16.8.0
  nvm use 16.8.0
  npm install -g npm@7.22.0
  \`\`\`

  Check:
  \`\`\`
  node -v
  npm -v
  \`\`\`

  # Build instructions:
  * The OS: MacOS, Windows or Linux
  * A step-by-step command line sequence:
      * \`npm install\`
      * \`npm run build\`
      * The extension will be placed in the \`build/{%folder%}\` folder

### Building with Docker Buildkit (https://docs.docker.com/build/buildkit/#getting-started)

Windows:
\`\`\`
set "DOCKER_BUILDKIT=1" & docker build -f Docker.buildkit -o build .
\`\`\`

Linux:
\`\`\`
DOCKER_BUILDKIT=1 docker build -f Docker.buildkit -o build .
\`\`\`
`);

module.exports = options => () => {
  const {
    extType,
  } = options;

  return ({
    name: "README.md",
    src: readmeText.replace(/{%folder%}/g, extType),
  });
};
