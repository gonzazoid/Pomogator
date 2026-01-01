const permanentListeners = {};

const addListener = (event, listener) => {
  permanentListeners[event] = listener;
};

const dispatcher = (message) => {
  if (!message) return;
  const {
    type,
    msg,
  } = message;
  if (type && permanentListeners[type]) {
    permanentListeners[type](msg);
  }
};

chrome.runtime.onMessage.addListener(dispatcher);

// ============================================

const observers = {};
const globalStorageListener = (msg) => {
  if (msg.key in observers) {
    observers[msg.key].forEach(listener => listener(msg.value));
  }
};
addListener("globalStorage", globalStorageListener);

const responseHandler = (response) => {
  const { error, result } = response;
  if (error) throw error;
  else return result;
};

const get = key => (
  chrome.runtime.sendMessage({ cmd: "get", key })
    .then(responseHandler)
);
const set = (key, value) => (
  chrome.runtime.sendMessage({ cmd: "set", key, value })
    .then(responseHandler)
);
const getAllKeys = () => (
  chrome.runtime.sendMessage({ cmd: "getAllKeys" })
    .then(responseHandler)
);
const removeItem = key => (
  chrome.runtime.sendMessage({ cmd: "removeItem", key })
    .then(responseHandler)
);

const observe = (key, listener) => {
  if (!observers[key]) {
    observers[key] = [];
  }
  observers[key].push(listener);
};

export default {
  get,
  set,
  getAllKeys,
  removeItem,
  observe,
};
