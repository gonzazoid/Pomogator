import {
  removeItems,
} from "background-script/api/utils/storage";

import files from "./files";

import dataUrlToBytes from "./utils/data-url-to-bytes";
import bytesToBase64DataUrl from "./utils/bytes-to-base64-url";
import getHash from "./utils/get-hash";

const onlyUnique = (value, index, array) => array.indexOf(value) === index;

// const isHexadecimal = str => str.split("").every(c => "0123456789abcdef".indexOf(c) !== -1);

const httpCacheEntryBtoa = async cacheEntry => ({
  ...cacheEntry,
  stream0: await bytesToBase64DataUrl(cacheEntry.stream0),
  stream1: await bytesToBase64DataUrl(cacheEntry.stream1),
  stream2: await bytesToBase64DataUrl(cacheEntry.stream2),
});

const get = async () => {
  const keys = await chrome.diskCache.keys("http");
  const httpCache = (
    Promise.all(
      (await Promise
        .all(keys.map(key => chrome.diskCache.getEntry("http", key)))
      )
        .filter(entry => entry)
        .map(entry => httpCacheEntryBtoa(entry)),
    )
  );
  return httpCache;
};

const set = async httpCache => (
  Promise.all(
    httpCache.map(entry => chrome.diskCache.putEntry("http", entry)),
  )
);

const getFiles = httpCache => (
  httpCache.map(httpCacheEntry => [httpCacheEntry.stream0, httpCacheEntry.stream1, httpCacheEntry.stream2])
    .flat()
    .filter(onlyUnique)
);

const clear = async (oldHttpCache, newHttpCache) => {
  const keys = await chrome.diskCache.keys("http");
  await Promise.all(keys.map(key => chrome.diskCache.deleteEntry("http", key)));
  if (oldHttpCache && newHttpCache) {
    const oldFileHashes = getFiles(oldHttpCache);
    const newFileHashes = getFiles(newHttpCache);
    const filesToRemove = oldFileHashes.filter(hash => !newFileHashes.includes(hash));
    removeItems(filesToRemove);
  }
};

const httpCacheEntryAtob = async cacheEntry => ({
  ...cacheEntry,
  stream0: await dataUrlToBytes(cacheEntry.stream0),
  stream1: await dataUrlToBytes(cacheEntry.stream1),
  stream2: await dataUrlToBytes(cacheEntry.stream2),
});

const resolveHttpCacheEntry = (resolveTable, entry) => (
  httpCacheEntryAtob({
    ...entry,
    stream0: resolveTable[entry.stream0],
    stream1: resolveTable[entry.stream1],
    stream2: resolveTable[entry.stream2],
  })
);

const resolveHttpCacheEntryForExport = (resolveTable, entry) => (
  {
    ...entry,
    stream0: resolveTable[entry.stream0],
    stream1: resolveTable[entry.stream1],
    stream2: resolveTable[entry.stream2],
  }
);

const resolveFiles = async (httpCache) => {
  const filesTable = await files.fetch(getFiles(httpCache));
  return Promise.all(httpCache.map(resolveHttpCacheEntry.bind(undefined, filesTable)));
};

const resolveFilesForExport = async (httpCache) => {
  const filesTable = await files.fetch(getFiles(httpCache));
  return Promise.all(httpCache.map(resolveHttpCacheEntryForExport.bind(undefined, filesTable)));
};

const prepareHttpCacheEntryToSave = async (httpEntry) => {
  const result = {
    ...httpEntry,
    stream0: await getHash(httpEntry.stream0),
    stream1: await getHash(httpEntry.stream1),
    stream2: await getHash(httpEntry.stream2),
  };
  await files.syncFiles([httpEntry.stream0, httpEntry.stream1, httpEntry.stream2]);
  return result;
};

const prepareToSave = httpCache => Promise.all(httpCache.map(prepareHttpCacheEntryToSave));

export default {
  get,
  set,
  clear,
  getFiles,
  resolveFiles,
  resolveFilesForExport,
  prepareToSave,
  httpCacheEntryAtob,
};
