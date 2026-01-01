const getImportsStr = modules => (
  modules
    .reduce((str, key) => (`${str}import * as ${key.name} from "services/${key.path}";\n`), "")
);

const getModulesStr = modules => (
  modules
    .reduce((str, key) => (`${str}\n  ${key.name},`), "")
);

const getModules = (options) => {
  const { modules } = options;
  const src = (
    `// It's generated code, don't try to change it, see /configs/src-generation/modules-list.js instead
${getImportsStr(modules)}
export default () => ({${getModulesStr(modules)}
});
`
  );
  return src;
};

module.exports = options => () => ({
  name: "src/integration/modules.js",
  src: getModules(options),
});
