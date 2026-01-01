const fs = require("fs-extra");

const getAvailableServices = () => (
  fs.readdirSync("./src/services", { withFileTypes: true })
    .filter(item => item.isDirectory())
    .map(item => item.name)
    .reduce((arr, path) => [
      ...arr,
      {
        path,
        name: (
          path.split("-")
            .reduce((str, key, i) => (
              `${str}${i === 0 ? key : key.charAt(0).toUpperCase() + key.slice(1)}`
            ), "")
        ),
      },
    ], [])
);

const makeRegexp = (pattern) => {
  const res = new RegExp(`^${pattern.split("*").join(".*")}$`);
  // console.log("REGEXP!!!", res, `^${pattern.split("*").join(".*")}$`);
  return res;
};
const checkRegexp = (pattern, name) => makeRegexp(pattern).test(name);
const matches = (pattern, name) => {
  const decision = pattern.includes("*") ? checkRegexp(pattern, name) : pattern === name;
  console.log("DECISION!!!", decision, pattern, name);
  return decision;
};

module.exports = (options) => {
  const { include, exclude } = options;
  console.log(include, exclude, getAvailableServices());
  return getAvailableServices()
    .filter(item => (!item.path.endsWith("-generic")))
    .filter(module => (include ? include.split(",").some(pattern => matches(pattern, module.path)) : true))
    .filter(module => (exclude ? !exclude.split(",").some(pattern => matches(pattern, module.path)) : true));
};
