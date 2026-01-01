import bytesToBase64DataUrl from "./utils/bytes-to-base64-url";
import dataUrlToBytes from "./utils/data-url-to-bytes";

const get = async () => {
  const iconMappings = await chrome.sqliteCache.exec("faviconCache", "SELECT * FROM icon_mapping;", []);
  const favicons = await chrome.sqliteCache.exec("faviconCache", "SELECT * FROM favicons;", []);
  const faviconBitmaps = (
    await chrome.sqliteCache.exec("faviconCache", "SELECT * FROM favicon_bitmaps;", [])
  );
  for (let i = 0; i < faviconBitmaps.length; i++) {
    /* eslint-disable-next-line no-await-in-loop */
    faviconBitmaps[i][3] = await bytesToBase64DataUrl(faviconBitmaps[i][3]); // image_data       PNG encoded data of the favicon.
  }
  return {
    iconMappings,
    favicons,
    faviconBitmaps,
  };
};

const set = async (faviconCache) => {
  const {
    iconMappings,
    favicons,
    faviconBitmaps,
  } = faviconCache;
  const iconMappingsInsert = "INSERT INTO 'icon_mapping' ('id', 'page_url', 'icon_id', 'page_url_type') VALUES (?, ?, ?, ?)";
  const iconMappingsPromises = iconMappings.map(iconMapping => chrome.sqliteCache.exec("faviconCache", iconMappingsInsert, iconMapping));

  const faviconsInsert = "INSERT INTO 'favicons' ('id', 'url', 'icon_type') VALUES (?, ?, ?)";
  const faviconPromises = favicons.map(favicon => chrome.sqliteCache.exec("faviconCache", faviconsInsert, favicon));

  const faviconBitmapsInsert = (
    "INSERT INTO 'favicon_bitmaps' ('id', 'icon_id', 'last_updated', 'image_data', 'width', 'height', 'last_requested') VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  const faviconBitmapsPromises = faviconBitmaps.map(async (faviconBitmap) => {
    const row = [...faviconBitmap];
    row[3] = await dataUrlToBytes(row[3]);
    return chrome.sqliteCache.exec("faviconCache", faviconBitmapsInsert, row);
  });

  return Promise.all([
    ...iconMappingsPromises,
    ...faviconPromises,
    ...faviconBitmapsPromises,
  ]);
};

const clear = async () => {
  await chrome.sqliteCache.exec("faviconCache", "DELETE FROM icon_mapping;", []);
  await chrome.sqliteCache.exec("faviconCache", "DELETE FROM favicons;", []);
  await chrome.sqliteCache.exec("faviconCache", "DELETE FROM favicon_bitmaps;", []);
};

export default {
  get,
  set,
  clear,
};
