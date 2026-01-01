const get = () => chrome.cookies.getAll({});

const set = async (cookies) => {
  const promises = cookies.map(async (_cookie) => {
    const cookie = { ..._cookie };
    cookie.url = `http${cookie.secure ? "s" : ""}://${cookie.domain.startsWith(".") ? cookie.domain.substring(1) : cookie.domain}${cookie.path}`;
    if (cookie.hostOnly) {
      cookie.domain = undefined;
    }
    if (cookie.domain && cookie.domain.startsWith(".")) {
      cookie.domain = cookie.domain.substring(1);
    }
    delete cookie.hostOnly;
    delete cookie.session;
    try {
      chrome.cookies.set(cookie)
        .catch((err) => {
          console.log("ERROR WHILE SET COOKIE!!! catched by promise handler", cookie, err);
        });
    } catch (err) {
      console.log("ERROR WHILE SET COOKIE!!! catched by try block", cookie, err);
    }
  });
  await Promise.all(promises);
};

const clear = async () => {
  const cookies = await chrome.cookies.getAll({});
  const promises = cookies.map(async (cookie) => {
    const url = `http${cookie.secure ? "s" : ""}://${cookie.domain.startsWith(".") ? cookie.domain.substring(1) : cookie.domain}${cookie.path}`;
    const {
      name,
      partitionKey,
      storeId,
    } = cookie;
    return chrome.cookies.remove({
      name,
      partitionKey,
      storeId,
      url,
    });
  });
  await Promise.all(promises);
};

export default {
  get,
  set,
  clear,
};
