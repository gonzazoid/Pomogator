const ignoreSchemas = [
  "chrome-extension:",
  "chrome-native:",
];
const isIgnoredUrl = (url) => {
  const parsedUrl = URL.parse(url);
  if (!parsedUrl) return true; // ignore illformed urls
  if (ignoreSchemas.includes(parsedUrl.protocol)) return true;

  return false;
};

const getAll = async () => {
  const windowId = (await chrome.windows.getCurrent()).id;
  const tabs = (
    (await chrome.tabs.query({}))
      .filter(tab => tab.windowId === windowId)
      .map(tab => tab.url)
      .filter(url => url)
      .filter(url => !isIgnoredUrl(url))
  );
  return tabs;
};

const closeAll = async () => {
  const windowId = (await chrome.windows.getCurrent()).id;
  const allTabs = await chrome.tabs.query({});
  const ids = (
    allTabs
      .filter(tab => (tab.windowId === windowId) && !!tab.url)
      .filter(tab => !isIgnoredUrl(tab.url))
      .map(tab => tab.id)
  );
  if (ids.length === allTabs.length) {
    await chrome.tabs.create({});
  }
  await chrome.tabs.remove(ids);
};

const open = async urls => urls.forEach(tabUrl => chrome.tabs.create({ url: tabUrl }));

export default {
  getAll,
  closeAll,
  open,
};
