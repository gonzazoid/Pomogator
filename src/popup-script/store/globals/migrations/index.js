import globals from "popup/store/globals/globals-list";
import globalStorage from "popup/store/globals/global-storage";

const migrationsList = globals.map(module => module.migrations).filter(module => !!module);

const migrate = async (migrations, appliedMigrations) => {
  const keys = migrations.map(migration => migration.name);
  const appliedThisTime = {};
  /* eslint-disable no-restricted-syntax, no-await-in-loop */
  for (const name of keys) {
    let migrationsToApply;
    if (name.toString() in appliedMigrations) {
      migrationsToApply = migrations.find(migration => migration.name === name).ups.filter(migration => migration.v > appliedMigrations[name]);
    } else {
      migrationsToApply = migrations.find(migration => migration.name === name).ups;
    }
    migrationsToApply.sort((migration1, migration2) => migration1.v - migration2.v);

    for (const migration of migrationsToApply) {
      if (migration.up) {
        if (typeof name === "string") {
          await migration.up(globalStorage, await globalStorage.get(name));
          appliedThisTime[name] = migration.v;
        }
        if (name instanceof RegExp) {
          const allKeys = await globalStorage.getAllKeys();
          const allPromises = allKeys.map(async (storageKey) => {
            if (name.test(storageKey)) {
              return migration.up(globalStorage, storageKey);
            }
            return null;
          });
          await Promise.all(allPromises);
          appliedThisTime[name.toString()] = migration.v;
        }
      }
    }
  }
  /* eslint-enable no-restricted-syntax, no-await-in-loop */
  return appliedThisTime;
};

let singleton = null;

const runMigrations = async () => {
  let appliedMigrations = await globalStorage.get("appliedMigrations");
  if (!appliedMigrations) {
    appliedMigrations = {};
  }

  const appliedThisTime = await migrate(migrationsList, appliedMigrations);
  if (!Object.keys(appliedThisTime).length) return;
  globalStorage.set("appliedMigrations", { ...appliedMigrations, ...appliedThisTime });
};

const dispatcher = () => {
  if (singleton) return singleton;
  singleton = runMigrations();
  return singleton;
};

export default dispatcher;
