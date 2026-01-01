import server from "background-script/api/server";
import {
  set,
  getMany,
  setMany,
} from "background-script/api/utils/storage";
import profile from "background-script/api/profile";

import getHash from "./utils/get-hash";

const onlyUnique = (value, index, array) => array.indexOf(value) === index;

const fetch = async (hashes) => {
  const files = await getMany(hashes);
  console.log("FILES!!!", hashes, files);

  const unresolved = hashes.filter(key => !files[key]);
  if (!unresolved.length) return files;
  const {
    login,
    authToken,
  } = await profile.credentials();

  if (!authToken) return files;

  const downloaded = await server.getFiles(login, authToken, unresolved);
  await setMany(downloaded);
  const table = { ...files, ...downloaded };
  return table;
};

const _syncFiles = async (hashes, resolveTable) => {
  if (!hashes.length) return;
  const {
    login,
    authToken,
  } = await profile.credentials();
  if (!authToken) return;
  const hash = hashes[0];
  const file = resolveTable[hash];
  try {
    await server.createFile(login, authToken, file);
    /* eslint-disable-next-line no-param-reassign */
    delete resolveTable[hash];
    setTimeout(() => _syncFiles(hashes.slice(1), resolveTable), 200);
  } catch {
    setTimeout(() => _syncFiles(hashes, resolveTable), 200);
  }
};

const syncFiles = async (_files) => {
  if (!_files.length) return;
  const files = _files.filter(onlyUnique);
  const hashes = await Promise.all(files.map(getHash));

  for (let i = 0; i < hashes.length; i++) {
    const hash = hashes[i];
    const file = files[i];
    /* eslint-disable-next-line no-await-in-loop */
    await set(hash, file); // TODO use setMany
  }

  const {
    login,
    authToken,
  } = await profile.credentials();

  if (!authToken) return;

  const present = await server.checkFiles(login, authToken, hashes);
  const notPresent = hashes.filter(x => !present.includes(x));
  if (!notPresent.length) return;

  const resolveTable = notPresent.reduce((acc, hash) => {
    const index = hashes.findIndex(current => current === hash);
    const file = files[index];
    acc[hash] = file;
    return acc;
  }, {});

  setTimeout(() => _syncFiles(notPresent, resolveTable), 200);
};

export default {
  fetch,
  syncFiles,
};
