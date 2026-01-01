import hexToBuffer from "./utils/hex-to-buffer";
import bufferToHex from "./utils/buffer-to-hex";

const get = async () => {
  const keys = await chrome.hstsCache.keys();
  const promises = keys.map(key => chrome.hstsCache.getEntry(key));
  const entries = await Promise.all(promises);
  const result = entries.map(entry => ({
    ...entry,
    key: bufferToHex(entry.key),
  }));

  return result;
};

const set = async (hstsCache) => {
  const entries = hstsCache.map(entry => ({
    ...entry,
    key: hexToBuffer(entry.key),
  }));
  const promises = entries.map(entry => chrome.hstsCache.putEntry(entry));
  return Promise.all(promises);
};

const clear = async () => {
  const keys = await chrome.hstsCache.keys();
  const promises = keys.map(key => chrome.hstsCache.deleteEntry(key));
  return Promise.all(promises);
};

export default {
  get,
  set,
  clear,
};
