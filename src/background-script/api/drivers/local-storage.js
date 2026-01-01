import hexToBuffer from "./utils/hex-to-buffer";
import bufferToHex from "./utils/buffer-to-hex";

/* eslint-disable-next-line no-promise-executor-return */
const till = delay => new Promise(resolve => setTimeout(resolve, delay));

const getKeys = async () => {
  const enc = new TextDecoder("utf-8");
  const rawKeys = await chrome.localStorages.keys();
  return rawKeys.filter(key => enc.decode(key).startsWith("_http"));
};

const get = async () => {
  await chrome.localStorages.flush();
  await till(1000);
  const keys = await getKeys();
  const promises = keys.map(key => chrome.localStorages.getEntry(key));
  const values = await Promise.all(promises);
  return values.map((value, i) => ({
    key: bufferToHex(keys[i]),
    value: bufferToHex(value),
  }));
};

const set = async (localStorage) => {
  const promises = localStorage.map(({ key, value }) => chrome.localStorages.putEntry(hexToBuffer(key), hexToBuffer(value)));
  return Promise.all(promises);
};

const clear = async () => {
  await till(1000);
  await chrome.localStorages.purgeMemory();
  await till(1000);
  const keys = await getKeys();
  const promises = keys.map(key => chrome.localStorages.deleteEntry(key));
  return Promise.all(promises);
};

export default {
  get,
  set,
  clear,
};
