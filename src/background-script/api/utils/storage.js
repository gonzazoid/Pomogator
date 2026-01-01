chrome.storage.onChanged.addListener((changes) => {
  const keys = Object.keys(changes);
  keys.forEach((key) => {
    const message = { msg: { key, value: changes[key].newValue }, type: "globalStorage" };
    chrome.runtime.sendMessage(message);
  });
});

const getMany = keys => chrome.storage.local.get(keys);
const setMany = values => chrome.storage.local.set(values);

const get = key => chrome.storage.local.get(key).then(response => response[key]);
const set = (key, value) => chrome.storage.local.set({ [key]: value });
const getAllKeys = () => chrome.storage.local.get(null).then(result => Object.keys(result)); // chrome.storage.local.getKeys(); - doesn't work
const removeItem = key => chrome.storage.local.remove(key);
const removeItems = keys => chrome.storage.local.remove(keys);

const update = async (key, values) => {
  console.log("UPDATE!!!", key, values);
  const object = await get(key);
  const freshObject = { ...object, ...values };
  return set(key, freshObject);
};

export {
  getMany,
  setMany,
  get,
  set,
  update,
  getAllKeys,
  removeItem,
  removeItems,
};
