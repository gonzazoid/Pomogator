const fs = require("fs-extra");

const toUpperCaseFirstSymbol = str => `${str.charAt(0).toUpperCase()}${str.slice(1)}`;

const toCamelCase = (str) => {
  const tokens = str.split("-");
  if (tokens.length === 1) return str;
  return `${tokens[0]}${tokens.slice(1).map(toUpperCaseFirstSymbol).join("")}`;
};

module.exports = options => () => {
  const {
    extType: formula,
  } = options;

  /* eslint-disable no-unused-vars */
  const globalKeys = fs.readJsonSync("./configs/src-generation/store-globals-list.json");
  const localKeys = fs.readJsonSync("./configs/src-generation/store-locals-list.json");
  /* eslint-enable no-unused-vars */

  const globalImports = globalKeys.map(key => `import ${toCamelCase(key)} from "./keys/${key}";`).join("\n");
  const globalExports = globalKeys.map(key => `  ${toCamelCase(key)},`).join("\n");

  const localImports = localKeys.map(key => `import ${toCamelCase(key)} from "./keys/${key}";`).join("\n");
  const localExports = localKeys.map(key => `  ${toCamelCase(key)},`).join("\n");

  let globalsSrc = "// It's generated code, don't try to change it, see /configs/src-generation/store.js instead\n\n";
  globalsSrc += `${globalImports}\n\nexport default [\n${globalExports}\n];\n`;

  let localsSrc = "// It's generated code, don't try to change it, see /configs/src-generation/store.js instead\n\n";
  localsSrc += `${localImports}\n\nexport default [\n${localExports}\n];\n`;

  return [
    {
      name: "src/popup-script/store/globals/globals-list.js",
      src: globalsSrc,
    },
    {
      name: "src/popup-script/store/locals/locals-list.js",
      src: localsSrc,
    },
  ];
};
