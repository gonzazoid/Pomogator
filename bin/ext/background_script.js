/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
var __webpack_exports__ = {};
/*!*****************************************************!*\
  !*** ./src/background-script/index.ts + 25 modules ***!
  \*****************************************************/

;// CONCATENATED MODULE: ./src/background-script/api/utils/storage.js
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
  const object = await get(key);
  const freshObject = { ...object, ...values };
  return set(key, freshObject);
};



;// CONCATENATED MODULE: ./node_modules/async-mutex/index.mjs
const E_TIMEOUT = new Error('timeout while waiting for mutex to become available');
const E_ALREADY_LOCKED = new Error('mutex already locked');
const E_CANCELED = new Error('request for lock canceled');

var __awaiter$2 = ( false) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
class Semaphore {
    constructor(_value, _cancelError = E_CANCELED) {
        this._value = _value;
        this._cancelError = _cancelError;
        this._queue = [];
        this._weightedWaiters = [];
    }
    acquire(weight = 1, priority = 0) {
        if (weight <= 0)
            throw new Error(`invalid weight ${weight}: must be positive`);
        return new Promise((resolve, reject) => {
            const task = { resolve, reject, weight, priority };
            const i = findIndexFromEnd(this._queue, (other) => priority <= other.priority);
            if (i === -1 && weight <= this._value) {
                // Needs immediate dispatch, skip the queue
                this._dispatchItem(task);
            }
            else {
                this._queue.splice(i + 1, 0, task);
            }
        });
    }
    runExclusive(callback_1) {
        return __awaiter$2(this, arguments, void 0, function* (callback, weight = 1, priority = 0) {
            const [value, release] = yield this.acquire(weight, priority);
            try {
                return yield callback(value);
            }
            finally {
                release();
            }
        });
    }
    waitForUnlock(weight = 1, priority = 0) {
        if (weight <= 0)
            throw new Error(`invalid weight ${weight}: must be positive`);
        if (this._couldLockImmediately(weight, priority)) {
            return Promise.resolve();
        }
        else {
            return new Promise((resolve) => {
                if (!this._weightedWaiters[weight - 1])
                    this._weightedWaiters[weight - 1] = [];
                insertSorted(this._weightedWaiters[weight - 1], { resolve, priority });
            });
        }
    }
    isLocked() {
        return this._value <= 0;
    }
    getValue() {
        return this._value;
    }
    setValue(value) {
        this._value = value;
        this._dispatchQueue();
    }
    release(weight = 1) {
        if (weight <= 0)
            throw new Error(`invalid weight ${weight}: must be positive`);
        this._value += weight;
        this._dispatchQueue();
    }
    cancel() {
        this._queue.forEach((entry) => entry.reject(this._cancelError));
        this._queue = [];
    }
    _dispatchQueue() {
        this._drainUnlockWaiters();
        while (this._queue.length > 0 && this._queue[0].weight <= this._value) {
            this._dispatchItem(this._queue.shift());
            this._drainUnlockWaiters();
        }
    }
    _dispatchItem(item) {
        const previousValue = this._value;
        this._value -= item.weight;
        item.resolve([previousValue, this._newReleaser(item.weight)]);
    }
    _newReleaser(weight) {
        let called = false;
        return () => {
            if (called)
                return;
            called = true;
            this.release(weight);
        };
    }
    _drainUnlockWaiters() {
        if (this._queue.length === 0) {
            for (let weight = this._value; weight > 0; weight--) {
                const waiters = this._weightedWaiters[weight - 1];
                if (!waiters)
                    continue;
                waiters.forEach((waiter) => waiter.resolve());
                this._weightedWaiters[weight - 1] = [];
            }
        }
        else {
            const queuedPriority = this._queue[0].priority;
            for (let weight = this._value; weight > 0; weight--) {
                const waiters = this._weightedWaiters[weight - 1];
                if (!waiters)
                    continue;
                const i = waiters.findIndex((waiter) => waiter.priority <= queuedPriority);
                (i === -1 ? waiters : waiters.splice(0, i))
                    .forEach((waiter => waiter.resolve()));
            }
        }
    }
    _couldLockImmediately(weight, priority) {
        return (this._queue.length === 0 || this._queue[0].priority < priority) &&
            weight <= this._value;
    }
}
function insertSorted(a, v) {
    const i = findIndexFromEnd(a, (other) => v.priority <= other.priority);
    a.splice(i + 1, 0, v);
}
function findIndexFromEnd(a, predicate) {
    for (let i = a.length - 1; i >= 0; i--) {
        if (predicate(a[i])) {
            return i;
        }
    }
    return -1;
}

var __awaiter$1 = ( false) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
class Mutex {
    constructor(cancelError) {
        this._semaphore = new Semaphore(1, cancelError);
    }
    acquire() {
        return __awaiter$1(this, arguments, void 0, function* (priority = 0) {
            const [, releaser] = yield this._semaphore.acquire(1, priority);
            return releaser;
        });
    }
    runExclusive(callback, priority = 0) {
        return this._semaphore.runExclusive(() => callback(), 1, priority);
    }
    isLocked() {
        return this._semaphore.isLocked();
    }
    waitForUnlock(priority = 0) {
        return this._semaphore.waitForUnlock(1, priority);
    }
    release() {
        if (this._semaphore.isLocked())
            this._semaphore.release();
    }
    cancel() {
        return this._semaphore.cancel();
    }
}

var __awaiter = ( false) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
function withTimeout(sync, timeout, timeoutError = E_TIMEOUT) {
    return {
        acquire: (weightOrPriority, priority) => {
            let weight;
            if (isSemaphore(sync)) {
                weight = weightOrPriority;
            }
            else {
                weight = undefined;
                priority = weightOrPriority;
            }
            if (weight !== undefined && weight <= 0) {
                throw new Error(`invalid weight ${weight}: must be positive`);
            }
            return new Promise((resolve, reject) => __awaiter(this, void 0, void 0, function* () {
                let isTimeout = false;
                const handle = setTimeout(() => {
                    isTimeout = true;
                    reject(timeoutError);
                }, timeout);
                try {
                    const ticket = yield (isSemaphore(sync)
                        ? sync.acquire(weight, priority)
                        : sync.acquire(priority));
                    if (isTimeout) {
                        const release = Array.isArray(ticket) ? ticket[1] : ticket;
                        release();
                    }
                    else {
                        clearTimeout(handle);
                        resolve(ticket);
                    }
                }
                catch (e) {
                    if (!isTimeout) {
                        clearTimeout(handle);
                        reject(e);
                    }
                }
            }));
        },
        runExclusive(callback, weight, priority) {
            return __awaiter(this, void 0, void 0, function* () {
                let release = () => undefined;
                try {
                    const ticket = yield this.acquire(weight, priority);
                    if (Array.isArray(ticket)) {
                        release = ticket[1];
                        return yield callback(ticket[0]);
                    }
                    else {
                        release = ticket;
                        return yield callback();
                    }
                }
                finally {
                    release();
                }
            });
        },
        release(weight) {
            sync.release(weight);
        },
        cancel() {
            return sync.cancel();
        },
        waitForUnlock: (weightOrPriority, priority) => {
            let weight;
            if (isSemaphore(sync)) {
                weight = weightOrPriority;
            }
            else {
                weight = undefined;
                priority = weightOrPriority;
            }
            if (weight !== undefined && weight <= 0) {
                throw new Error(`invalid weight ${weight}: must be positive`);
            }
            return new Promise((resolve, reject) => {
                const handle = setTimeout(() => reject(timeoutError), timeout);
                (isSemaphore(sync)
                    ? sync.waitForUnlock(weight, priority)
                    : sync.waitForUnlock(priority)).then(() => {
                    clearTimeout(handle);
                    resolve();
                });
            });
        },
        isLocked: () => sync.isLocked(),
        getValue: () => sync.getValue(),
        setValue: (value) => sync.setValue(value),
    };
}
function isSemaphore(sync) {
    return sync.getValue !== undefined;
}

// eslint-disable-next-lisne @typescript-eslint/explicit-module-boundary-types
function tryAcquire(sync, alreadyAcquiredError = E_ALREADY_LOCKED) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return withTimeout(sync, 0, alreadyAcquiredError);
}



;// CONCATENATED MODULE: ./src/background-script/api/mutex-table.js


const onlyUnique = (value, index, array) => array.indexOf(value) === index;

const table = {
  profile: new Mutex(),
  sessions: {},
  items: {},
};

const lockProfile = () => (
  table.profile
    .waitForUnlock()
    .then(() => table.profile.acquire())
);

const releaseProfile = () => table.profile.release();

const lockSession = (sessionId) => {
  if (!table.sessions[sessionId]) {
    table.sessions[sessionId] = new Mutex();
  }
  return (
    table.sessions[sessionId]
      .waitForUnlock()
      .then(() => table.sessions[sessionId].acquire())
  );
};

const deleteSessions = (sessionsIds) => {
  sessionsIds.forEach((sessionId) => { delete table.sessions[sessionId]; });
};

const releaseSession = sessionId => table.sessions[sessionId].release();

const lockSessions = sessionsIds => Promise.all(sessionsIds.filter(onlyUnique).map(lockSession));

const releaseSessions = sessionsIds => Promise.all(sessionsIds.filter(onlyUnique).map(releaseSession));

const lockItem = (itemId) => {
  if (!table.items[itemId]) {
    table.items[itemId] = new Mutex();
  }
  return (
    table.items[itemId]
      .waitForUnlock()
      .then(() => table.items[itemId].acquire())
  );
};

const releaseItem = itemId => table.items[itemId].release();

const lockItems = itemsIds => Promise.all(itemsIds.filter(onlyUnique).map(lockItem));

const releaseItems = itemsIds => Promise.all(itemsIds.filter(onlyUnique).map(releaseItem));



;// CONCATENATED MODULE: ./src/background-script/api/server/index.js
// import config from "generated/config";

/* eslint-disable-next-line no-undef */
const backendDomain = "gonzazoid.com"; // DefinePlugin
const serverUrl = `https://${backendDomain}/api/`;
const method = "POST";
const headers = {
  "Content-Type": "application/json",
};

const joinFilesChunks = (chunks) => {
  console.log("JOIN CHUNKS!!!", chunks);
  const files = chunks.reduce((acc, chunk) => {
    if (!acc[chunk.hash]) {
      acc[chunk.hash] = [];
    }
    acc[chunk.hash].push(chunk);
    return acc;
  }, {});

  return (
    Object.keys(files)
      .reduce((acc, hash) => {
        acc[hash] = files[hash]
          .sort((chunk1, chunk2) => chunk1.chunkNum - chunk2.chunkNum)
          .map(chunk => chunk.body)
          .join("");
        return acc;
      }, {})
  );
};

const checkJsonResponse = (response) => {
  if (response.status === 200) {
    return (
      response.json()
        .then(({ err, result }) => {
          if (err) return Promise.reject(err);
          return Promise.resolve(result);
        })
    );
  }
  return Promise.reject(response.status);
};

const server = {
  signup: (login, password) => (
    fetch(`${serverUrl}signup`, {
      method,
      headers,
      body: JSON.stringify({ login, password }),
    })
      .then(checkJsonResponse)
  ),
  login: (login, password) => (
    fetch(`${serverUrl}login`, {
      method,
      headers,
      body: JSON.stringify({ login, password }),
    })
      .then(checkJsonResponse)
  ),
  logout: (login, authToken) => fetch(`${serverUrl}logout`, {
    method,
    headers,
    body: JSON.stringify({ login, authToken }),
  }),
  updateUser: (login, authToken, update) => (
    fetch(`${serverUrl}users/update`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, ...update }),
    })
      .then(checkJsonResponse)
  ),
  getAccounts: (login, authToken, userId) => (
    fetch(`${serverUrl}money/getAccounts`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, userId }),
    })
      .then(checkJsonResponse)
  ),
  buy: (login, authToken, payload) => (
    fetch(`${serverUrl}sessions/buy`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, ...payload }),
    })
      .then(checkJsonResponse)
  ),

  getUser: (login, authToken, userId) => (
    fetch(`${serverUrl}users/getOne`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, userId }),
    })
      .then(checkJsonResponse)
  ),
  getUsers: (login, authToken, query) => (
    fetch(`${serverUrl}users/getMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, query }),
    })
      .then(checkJsonResponse)
  ),
  createFile: (login, authToken, file) => (
    fetch(`${serverUrl}files/create`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, file }),
    })
      .then(checkJsonResponse)
  ),
  getFile: (login, authToken, hash) => (
    fetch(`${serverUrl}files/getMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, filesIds: [hash] }),
    })
      .then(checkJsonResponse)
      .then(joinFilesChunks)
      .then(([file]) => file)
  ),
  getFiles: (login, authToken, hashes) => (
    fetch(`${serverUrl}files/getMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, filesIds: hashes }),
    })
      .then(checkJsonResponse)
      .then(joinFilesChunks)
  ),
  checkFiles: (login, authToken, hashes) => (
    fetch(`${serverUrl}files/checkMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, filesIds: hashes }),
    })
      .then(checkJsonResponse)
  ),

  getSessions: (login, authToken, sessionsIds) => (
    fetch(`${serverUrl}sessions/getMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, sessionsIds }),
    })
      .then(checkJsonResponse)
  ),
  getSessionsDescription: (login, authToken, sessionsIds) => (
    fetch(`${serverUrl}sessions/getManyShort`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, sessionsIds }),
    })
      .then(checkJsonResponse)
  ),
  getOwnSessions: (login, authToken) => (
    fetch(`${serverUrl}sessions/getAll`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken }),
    })
      .then(checkJsonResponse)
  ),
  // TODO files
  createSession: (login, authToken, session) => (
    fetch(`${serverUrl}sessions/create`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, session }),
    })
      .then(checkJsonResponse)
      .then(({ sessionId }) => sessionId)
  ),
  // TODO files
  updateSession: (login, authToken, session) => (
    fetch(`${serverUrl}sessions/update`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, session }),
    })
      .then(checkJsonResponse)
  ),
  patchSessions: (login, authToken, sessionsIds, patch) => (
    fetch(`${serverUrl}sessions/patch`, {
      method,
      headers,
      body: JSON.stringify({
        login,
        authToken,
        sessionsIds,
        patch,
      }),
    })
      .then(checkJsonResponse)
  ),
  // TODO files
  deleteSessions: (login, authToken, sessionsIds) => (
    fetch(`${serverUrl}sessions/deleteMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, sessionsIds }),
    })
      .then(checkJsonResponse)
  ),
  sendSessions: (login, authToken, sessionsIds, to) => (
    fetch(`${serverUrl}sessions/send`, {
      method,
      headers,
      body: JSON.stringify({
        login,
        authToken,
        sessionsIds,
        to,
      }),
    })
      .then(checkJsonResponse)
  ),

  getItem: (login, authToken, itemId) => (
    fetch(`${serverUrl}items/getOne`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, itemId }),
    })
      .then(checkJsonResponse)
  ),
  getItems: (login, authToken, itemsIds) => (
    fetch(`${serverUrl}items/getMany`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, itemsIds }),
    })
      .then(checkJsonResponse)
  ),
  getOwnItems: (login, authToken) => (
    fetch(`${serverUrl}items/getAll`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken }),
    })
      .then(checkJsonResponse)
  ),
  getAllActiveItems: (login, authToken) => (
    fetch(`${serverUrl}items/getAllActive`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken }),
    })
      .then(checkJsonResponse)
  ),
  getSessionsAmount: (login, authToken, itemsIds) => (
    fetch(`${serverUrl}items/getSessionsAmount`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, itemsIds }),
    })
      .then(checkJsonResponse)
  ),
  createItem: (login, authToken, item) => (
    fetch(`${serverUrl}items/create`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, item }),
    })
      .then(checkJsonResponse)
      .then(({ itemId }) => itemId)
  ),
  updateItem: (login, authToken, item) => (
    fetch(`${serverUrl}items/update`, {
      method,
      headers,
      body: JSON.stringify({ login, authToken, item }),
    })
      .then(checkJsonResponse)
  ),

  sendMoney: (
    login,
    authToken,
    senderId,
    senderAccount,
    receiverId,
    receiverAccount,
    amount,
  ) => (
    fetch(`${serverUrl}money/send`, {
      method,
      headers,
      body: JSON.stringify({
        login,
        authToken,
        senderId,
        senderAccount,
        receiverId,
        receiverAccount,
        amount,
      }),
    })
      .then(checkJsonResponse)
  ),

};

/* harmony default export */ const api_server = (server);

;// CONCATENATED MODULE: ./src/background-script/api/profile.js
/*
  profile structure TODO typescript it
  id: UUID,
  login: string,
  publicName: string,
  authToken: UUID,
  accounts: {
    balance: BigInt,
    hold: BigInt,
  },
  email: string,
  phone: string,
  telegram: string,
  settings: {
    itemsView: {
      [UUID]: {
        opened: boolean,
        bookmarked: boolean
      }
    },
    sessionsView: {
      [UUID]: {
        touched: boolean,
      }
    }
  }
*/







class Profile {
  constructor() { // TODO memory leak
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.profile) {
        this.profile = changes.profile.newValue;
      }
    });
  }

  login(login, password) {
    return (
      lockProfile()
        .then(() => api_server.login(login, password))
        .then(profile => set("profile", profile))
        .then(() => this.pullAccounts(true))
        .finally(() => releaseProfile())
    );
  }

  async get() {
    if (!this.profile) this.profile = await get("profile");
    return this.profile;
  }

  async credentials() {
    if (!this?.profile?.authToken) this.profile = await get("profile");
    const { login, authToken, id } = this.profile;
    return { login, authToken, id };
  }

  async logout() {
    return (
      this.credentials()
        .then(({ login, authToken }) => (
          lockProfile()
            .then(() => api_server.logout(login, authToken))
        ))
        .then(() => { this.profile = undefined; })
        .finally(() => releaseProfile())
        .then(() => removeItem("profile"))
        .then(() => removeItem("items")) // TODO mutex
        .then(() => removeItem("sessions")) // TODO mutex
        .then(() => removeItem("currentSession"))
        .then(() => removeItem("users"))
    );
  }

  signup(login, password) {
    return (
      lockProfile()
        .then(() => api_server.signup(login, password))
        .then(profile => set("profile", profile))
        .finally(() => releaseProfile())
    );
  }

  push(updateData, transit = false) {
    return (
      this.credentials()
        .then(({ login, authToken }) => (
          (transit ? Promise.resolve() : lockProfile())
            .then(() => api_server.updateUser(login, authToken, updateData))
        ))
        .then(() => update("profile", updateData))
        .finally(() => (transit ? Promise.resolve() : releaseProfile()))
    );
  }

  pull(transit = false) {
    return (
      this.credentials()
        .then(({ id, login, authToken }) => (
          (transit ? Promise.resolve() : lockProfile())
            .then(() => api_server.getUser(login, authToken, id))
        ))
        .then(profile => update("profile", profile))
        .finally(() => (transit ? Promise.resolve() : releaseProfile()))
    );
  }

  pullAccounts(transit = false) {
    return (
      this.credentials()
        .then(({ id, login, authToken }) => (
          (transit ? Promise.resolve() : lockProfile())
            .then(() => api_server.getAccounts(login, authToken, id))
        ))
        .then(accounts => update("profile", { accounts }))
        .finally(() => (transit ? Promise.resolve() : releaseProfile()))
    );
  }

  sendMoney(
    senderId,
    senderAccount,
    receiverId,
    receiverAccount,
    amount,
  ) {
    return (
      lockProfile()
        .then(() => this.credentials())
        .then(({ login, authToken }) => api_server.sendMoney(
          login,
          authToken,
          senderId,
          senderAccount,
          receiverId,
          receiverAccount,
          amount,
        ))
        .then(() => this.pullAccounts(true))
        .finally(() => releaseProfile())
    );
  }

  updateSessionSettings(sessionId, updateData) {
    return (
      lockProfile()
        .then(() => get("profile"))
        .then(profileData => ({
          settings: {
            ...(profileData?.settings ?? {}),
            sessionsView: {
              ...(profileData?.settings?.sessionsView ?? {}),
              [sessionId]: {
                ...(profileData?.settings?.sessionsView?.[sessionId] ?? {}),
                ...updateData,
              },
            },
          },
        }))
        .then(newSettings => this.push(newSettings, true))
        .finally(() => releaseProfile())
    );
  }

  changeSessionsTouchedStatus(sessionsIds, touched) {
    return (
      lockProfile()
        .then(() => get("profile"))
        .then((profileData) => {
          const sessions = profileData?.settings?.sessionsView ?? {};
          const updateData = sessionsIds.reduce((acc, sessionId) => ({
            ...acc,
            [sessionId]: {
              ...(sessions?.[sessionId] ?? {}),
              touched,
            },
          }), {});
          const newSettings = {
            settings: {
              ...(profileData?.settings ?? {}),
              sessionsView: {
                ...sessions,
                ...updateData,
              },
            },
          };
          return newSettings;
        })
        .then(newSettings => this.push(newSettings, true))
        .finally(() => releaseProfile())
    );
  }

  deleteSessionsSettings(sessionsIds) {
    return (
      lockProfile()
        .then(() => get("profile"))
        .then((profileData) => {
          const sessions = profileData?.settings?.sessionsView ?? {};
          sessionsIds.forEach((sessionId) => { delete sessions[sessionId]; });
          const newSettings = {
            settings: {
              ...(profileData?.settings ?? {}),
              sessionsView: {
                ...sessions,
              },
            },
          };
          return newSettings;
        })
        .then(newSettings => this.push(newSettings, true))
        .finally(() => releaseProfile())
    );
  }
}

const profile = new Profile();

/* harmony default export */ const api_profile = (profile);

;// CONCATENATED MODULE: ./node_modules/uuid/dist/esm-browser/native.js
const randomUUID = typeof crypto !== 'undefined' && crypto.randomUUID && crypto.randomUUID.bind(crypto);
/* harmony default export */ const esm_browser_native = ({
  randomUUID
});
;// CONCATENATED MODULE: ./node_modules/uuid/dist/esm-browser/rng.js
// Unique ID creation requires a high quality random # generator. In the browser we therefore
// require the crypto API and do not support built-in fallback to lower quality random number
// generators (like Math.random()).
let getRandomValues;
const rnds8 = new Uint8Array(16);
function rng() {
  // lazy load so that environments that need to polyfill have a chance to do so
  if (!getRandomValues) {
    // getRandomValues needs to be invoked in a context where "this" is a Crypto implementation.
    getRandomValues = typeof crypto !== 'undefined' && crypto.getRandomValues && crypto.getRandomValues.bind(crypto);

    if (!getRandomValues) {
      throw new Error('crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported');
    }
  }

  return getRandomValues(rnds8);
}
;// CONCATENATED MODULE: ./node_modules/uuid/dist/esm-browser/stringify.js

/**
 * Convert array of 16 byte values to UUID string format of the form:
 * XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
 */

const byteToHex = [];

for (let i = 0; i < 256; ++i) {
  byteToHex.push((i + 0x100).toString(16).slice(1));
}

function unsafeStringify(arr, offset = 0) {
  // Note: Be careful editing this code!  It's been tuned for performance
  // and works in ways you may not expect. See https://github.com/uuidjs/uuid/pull/434
  return (byteToHex[arr[offset + 0]] + byteToHex[arr[offset + 1]] + byteToHex[arr[offset + 2]] + byteToHex[arr[offset + 3]] + '-' + byteToHex[arr[offset + 4]] + byteToHex[arr[offset + 5]] + '-' + byteToHex[arr[offset + 6]] + byteToHex[arr[offset + 7]] + '-' + byteToHex[arr[offset + 8]] + byteToHex[arr[offset + 9]] + '-' + byteToHex[arr[offset + 10]] + byteToHex[arr[offset + 11]] + byteToHex[arr[offset + 12]] + byteToHex[arr[offset + 13]] + byteToHex[arr[offset + 14]] + byteToHex[arr[offset + 15]]).toLowerCase();
}

function stringify(arr, offset = 0) {
  const uuid = unsafeStringify(arr, offset); // Consistency check for valid UUID.  If this throws, it's likely due to one
  // of the following:
  // - One or more input array values don't map to a hex octet (leading to
  // "undefined" in the uuid)
  // - Invalid input values for the RFC `version` or `variant` fields

  if (!validate(uuid)) {
    throw TypeError('Stringified UUID is invalid');
  }

  return uuid;
}

/* harmony default export */ const esm_browser_stringify = ((/* unused pure expression or super */ null && (stringify)));
;// CONCATENATED MODULE: ./node_modules/uuid/dist/esm-browser/v4.js




function v4(options, buf, offset) {
  if (esm_browser_native.randomUUID && !buf && !options) {
    return esm_browser_native.randomUUID();
  }

  options = options || {};
  const rnds = options.random || (options.rng || rng)(); // Per 4.4, set bits for version and `clock_seq_hi_and_reserved`

  rnds[6] = rnds[6] & 0x0f | 0x40;
  rnds[8] = rnds[8] & 0x3f | 0x80; // Copy bytes to buffer, if provided

  if (buf) {
    offset = offset || 0;

    for (let i = 0; i < 16; ++i) {
      buf[offset + i] = rnds[i];
    }

    return buf;
  }

  return unsafeStringify(rnds);
}

/* harmony default export */ const esm_browser_v4 = (v4);
;// CONCATENATED MODULE: ./src/background-script/api/tabs.js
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

const tabs_open = async urls => urls.forEach(tabUrl => chrome.tabs.create({ url: tabUrl }));

/* harmony default export */ const api_tabs = ({
  getAll,
  closeAll,
  open: tabs_open,
});

;// CONCATENATED MODULE: ./src/background-script/api/drivers/cookies.js
const cookies_get = () => chrome.cookies.getAll({});

const cookies_set = async (cookies) => {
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

/* harmony default export */ const drivers_cookies = ({
  get: cookies_get,
  set: cookies_set,
  clear,
});

;// CONCATENATED MODULE: ./src/background-script/api/drivers/utils/buffer-to-hex.js
const buffer_to_hex_byteToHex = [];

for (let n = 0; n <= 0xff; ++n) {
  const hexOctet = n.toString(16).padStart(2, "0");
  buffer_to_hex_byteToHex.push(hexOctet);
}

const bufferToHex = (buff) => {
  const arr = new Uint8Array(buff);

  const hexOctets = new Array(arr.length);
  for (let i = 0; i < arr.length; ++i) {
    hexOctets[i] = buffer_to_hex_byteToHex[arr[i]];
  }
  return hexOctets.join("");
};

/* harmony default export */ const buffer_to_hex = (bufferToHex);

;// CONCATENATED MODULE: ./src/background-script/api/drivers/utils/get-hash.js


const getHash = async (body) => {
  const enc = new TextEncoder();
  const binHash = await crypto.subtle.digest("sha-256", enc.encode(body));
  return buffer_to_hex(binHash);
};

/* harmony default export */ const get_hash = (getHash);

;// CONCATENATED MODULE: ./src/background-script/api/drivers/files.js






const files_onlyUnique = (value, index, array) => array.indexOf(value) === index;

const files_fetch = async (hashes) => {
  const files = await getMany(hashes);

  const unresolved = hashes.filter(key => !files[key]);
  if (!unresolved.length) return files;
  const {
    login,
    authToken,
  } = await api_profile.credentials();

  if (!authToken) return files;

  const downloaded = await api_server.getFiles(login, authToken, unresolved);
  await setMany(downloaded);
  const table = { ...files, ...downloaded };
  return table;
};

const _syncFiles = async (hashes, resolveTable) => {
  if (!hashes.length) return;
  const {
    login,
    authToken,
  } = await api_profile.credentials();
  if (!authToken) return;
  const hash = hashes[0];
  const file = resolveTable[hash];
  try {
    await api_server.createFile(login, authToken, file);
    /* eslint-disable-next-line no-param-reassign */
    delete resolveTable[hash];
    setTimeout(() => _syncFiles(hashes.slice(1), resolveTable), 200);
  } catch {
    setTimeout(() => _syncFiles(hashes, resolveTable), 200);
  }
};

const syncFiles = async (_files) => {
  if (!_files.length) return;
  const files = _files.filter(files_onlyUnique);
  const hashes = await Promise.all(files.map(get_hash));

  for (let i = 0; i < hashes.length; i++) {
    const hash = hashes[i];
    const file = files[i];
    /* eslint-disable-next-line no-await-in-loop */
    await set(hash, file); // TODO use setMany
  }

  const {
    login,
    authToken,
  } = await api_profile.credentials();

  if (!authToken) return;

  const present = await api_server.checkFiles(login, authToken, hashes);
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

/* harmony default export */ const files = ({
  fetch: files_fetch,
  syncFiles,
});

;// CONCATENATED MODULE: ./src/background-script/api/drivers/utils/data-url-to-bytes.js
const dataUrlToBytes = async (dataUrl) => {
  try {
    const res = await fetch(dataUrl);
    return res.arrayBuffer();
  } catch (e) {}

  return new ArrayBuffer();
};

/* harmony default export */ const data_url_to_bytes = (dataUrlToBytes);

;// CONCATENATED MODULE: ./src/background-script/api/drivers/utils/bytes-to-base64-url.js
const bytesToBase64DataUrl = (bytes, type = "application/octet-stream") => (
  new Promise((resolve, reject) => {
    const reader = Object.assign(new FileReader(), {
      onload: () => resolve(reader.result),
      onerror: () => reject(reader.error),
    });
    reader.readAsDataURL(new File([bytes], "", { type }));
  })
);

/* harmony default export */ const bytes_to_base64_url = (bytesToBase64DataUrl);

;// CONCATENATED MODULE: ./src/background-script/api/drivers/http.js








const http_onlyUnique = (value, index, array) => array.indexOf(value) === index;

// const isHexadecimal = str => str.split("").every(c => "0123456789abcdef".indexOf(c) !== -1);

const httpCacheEntryBtoa = async cacheEntry => ({
  ...cacheEntry,
  stream0: await bytes_to_base64_url(cacheEntry.stream0),
  stream1: await bytes_to_base64_url(cacheEntry.stream1),
  stream2: await bytes_to_base64_url(cacheEntry.stream2),
});

const http_get = async () => {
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

const http_set = async httpCache => (
  Promise.all(
    httpCache.map(entry => chrome.diskCache.putEntry("http", entry)),
  )
);

const getFiles = httpCache => (
  httpCache.map(httpCacheEntry => [httpCacheEntry.stream0, httpCacheEntry.stream1, httpCacheEntry.stream2])
    .flat()
    .filter(http_onlyUnique)
);

const http_clear = async (oldHttpCache, newHttpCache) => {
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
  stream0: await data_url_to_bytes(cacheEntry.stream0),
  stream1: await data_url_to_bytes(cacheEntry.stream1),
  stream2: await data_url_to_bytes(cacheEntry.stream2),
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
    stream0: await get_hash(httpEntry.stream0),
    stream1: await get_hash(httpEntry.stream1),
    stream2: await get_hash(httpEntry.stream2),
  };
  await files.syncFiles([httpEntry.stream0, httpEntry.stream1, httpEntry.stream2]);
  return result;
};

const prepareToSave = httpCache => Promise.all(httpCache.map(prepareHttpCacheEntryToSave));

/* harmony default export */ const http = ({
  get: http_get,
  set: http_set,
  clear: http_clear,
  getFiles,
  resolveFiles,
  resolveFilesForExport,
  prepareToSave,
  httpCacheEntryAtob,
});

;// CONCATENATED MODULE: ./src/background-script/api/drivers/utils/hex-to-buffer.js
const chunkStr = (str, size) => {
  const numChunks = Math.ceil(str.length / size);
  const chunks = new Array(numChunks);

  for (let i = 0, o = 0; i < numChunks; ++i, o += size) {
    chunks[i] = str.substring(o, o + size);
  }

  return chunks;
};

const hexToBuffer = (str) => {
  const chunks = chunkStr(str, 2);
  const integers = chunks.map(chunk => parseInt(chunk, 16));
  const array = new Uint8Array(integers);
  return array.buffer;
};

/* harmony default export */ const hex_to_buffer = (hexToBuffer);

;// CONCATENATED MODULE: ./src/background-script/api/drivers/hsts.js



const hsts_get = async () => {
  const keys = await chrome.hstsCache.keys();
  const promises = keys.map(key => chrome.hstsCache.getEntry(key));
  const entries = await Promise.all(promises);
  const result = entries.map(entry => ({
    ...entry,
    key: buffer_to_hex(entry.key),
  }));

  return result;
};

const hsts_set = async (hstsCache) => {
  const entries = hstsCache.map(entry => ({
    ...entry,
    key: hex_to_buffer(entry.key),
  }));
  const promises = entries.map(entry => chrome.hstsCache.putEntry(entry));
  return Promise.all(promises);
};

const hsts_clear = async () => {
  const keys = await chrome.hstsCache.keys();
  const promises = keys.map(key => chrome.hstsCache.deleteEntry(key));
  return Promise.all(promises);
};

/* harmony default export */ const hsts = ({
  get: hsts_get,
  set: hsts_set,
  clear: hsts_clear,
});

;// CONCATENATED MODULE: ./src/background-script/api/drivers/favicon.js



const favicon_get = async () => {
  const iconMappings = await chrome.sqliteCache.exec("faviconCache", "SELECT * FROM icon_mapping;", []);
  const favicons = await chrome.sqliteCache.exec("faviconCache", "SELECT * FROM favicons;", []);
  const faviconBitmaps = (
    await chrome.sqliteCache.exec("faviconCache", "SELECT * FROM favicon_bitmaps;", [])
  );
  for (let i = 0; i < faviconBitmaps.length; i++) {
    /* eslint-disable-next-line no-await-in-loop */
    faviconBitmaps[i][3] = await bytes_to_base64_url(faviconBitmaps[i][3]); // image_data       PNG encoded data of the favicon.
  }
  return {
    iconMappings,
    favicons,
    faviconBitmaps,
  };
};

const favicon_set = async (faviconCache) => {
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
    row[3] = await data_url_to_bytes(row[3]);
    return chrome.sqliteCache.exec("faviconCache", faviconBitmapsInsert, row);
  });

  return Promise.all([
    ...iconMappingsPromises,
    ...faviconPromises,
    ...faviconBitmapsPromises,
  ]);
};

const favicon_clear = async () => {
  await chrome.sqliteCache.exec("faviconCache", "DELETE FROM icon_mapping;", []);
  await chrome.sqliteCache.exec("faviconCache", "DELETE FROM favicons;", []);
  await chrome.sqliteCache.exec("faviconCache", "DELETE FROM favicon_bitmaps;", []);
};

/* harmony default export */ const favicon = ({
  get: favicon_get,
  set: favicon_set,
  clear: favicon_clear,
});

;// CONCATENATED MODULE: ./src/background-script/api/drivers/local-storage.js



/* eslint-disable-next-line no-promise-executor-return */
const till = delay => new Promise(resolve => setTimeout(resolve, delay));

const getKeys = async () => {
  const enc = new TextDecoder("utf-8");
  const rawKeys = await chrome.localStorages.keys();
  return rawKeys.filter(key => enc.decode(key).startsWith("_http"));
};

const local_storage_get = async () => {
  await chrome.localStorages.flush();
  await till(1000);
  const keys = await getKeys();
  const promises = keys.map(key => chrome.localStorages.getEntry(key));
  const values = await Promise.all(promises);
  return values.map((value, i) => ({
    key: buffer_to_hex(keys[i]),
    value: buffer_to_hex(value),
  }));
};

const local_storage_set = async (localStorage) => {
  const promises = localStorage.map(({ key, value }) => chrome.localStorages.putEntry(hex_to_buffer(key), hex_to_buffer(value)));
  return Promise.all(promises);
};

const local_storage_clear = async () => {
  await till(1000);
  await chrome.localStorages.purgeMemory();
  await till(1000);
  const keys = await getKeys();
  const promises = keys.map(key => chrome.localStorages.deleteEntry(key));
  return Promise.all(promises);
};

/* harmony default export */ const local_storage = ({
  get: local_storage_get,
  set: local_storage_set,
  clear: local_storage_clear,
});

;// CONCATENATED MODULE: ./src/background-script/api/sessions.js



















const prepareSessionToSave = async (session) => {
  if (!session.httpCache) return session;
  return ({
    ...session,
    httpCache: await http.prepareToSave(session.httpCache),
  });
};

const sessions_getFiles = (session) => {
  if (!session.httpCache) return [];
  return http.getFiles(session.httpCache);
};

const sessions_resolveFiles = async (session) => {
  if (!session.httpCache) return session;

  return {
    ...session,
    httpCache: await http.resolveFiles(session.httpCache),
  };
};

const sessions_resolveFilesForExport = async (session) => {
  if (!session.httpCache) return session;

  return {
    ...session,
    httpCache: await http.resolveFilesForExport(session.httpCache),
  };
};

class Sessions {
  async getSessionState() {
    const tabs = await api_tabs.getAll();
    await api_tabs.closeAll();

    const data = {
      tabs,
    };

    const tasks = [];
    tasks.push(drivers_cookies.get());
    tasks.push(chrome.diskCache ? http.get() : null);
    tasks.push(chrome.hstsCache ? hsts.get() : null);
    tasks.push(chrome.sqliteCache ? favicon.get() : null);
    tasks.push(chrome.localStorages ? local_storage.get() : null);

    const [
      cookies,
      httpCache,
      hstsCache,
      faviconCache,
      localStoragesPlain,
    ] = await Promise.all(tasks);

    data.cookies = cookies;
    data.httpCache = httpCache;
    data.hstsCache = hstsCache;
    data.faviconCache = faviconCache;
    data.localStoragesPlain = localStoragesPlain;

    return data;
  }

  async syncFilesAndGetNormalizedSession(fullSession) {
    const hashes = sessions_getFiles(fullSession);
    await files.syncFiles(hashes); // TODO make it as task
    const normalizedSession = await prepareSessionToSave(fullSession);
    return normalizedSession;
  }

  async clearSessionState(states) {
    return (
      set("somethingInProgress", "savingSession")
        .then(async () => {
          await api_tabs.closeAll();
          const tasks = [drivers_cookies.clear()];

          if (chrome.diskCache) {
            if (states) {
              const { oldSession, newSession } = states;
              tasks.push(http.clear(oldSession.httpCache, newSession.httpCache));
            } else {
              tasks.push(http.clear());
            }
          }

          if (chrome.hstsCache) {
            tasks.push(hsts.clear());
          }

          if (chrome.sqliteCache) {
            tasks.push(favicon.clear());
          }

          if (chrome.localStorages) {
            tasks.push(local_storage.clear());
          }
          return Promise.all(tasks);
        })
        .finally(() => set("somethingInProgress", ""))
    );
  }

  async createSession(sessionName, sessionData = {}) {
    const {
      id,
      login,
      authToken,
    } = await api_profile.credentials();

    const tabs = await api_tabs.getAll();
    const data = {
      ownerId: id,
      title: sessionName,
      tabs,
      ...sessionData,
    };

    const normalizedSession = await this.syncFilesAndGetNormalizedSession(data);

    if (!authToken) {
      const sessionId = esm_browser_v4();
      return (
        update("sessions", { [sessionId]: { ...normalizedSession, id: sessionId } })
          .then(() => set("currentSession", sessionId))
      );
    }

    return (
      api_server.createSession(login, authToken, normalizedSession)
        .then(sessionId => (
          update("sessions", { [sessionId]: { ...normalizedSession, id: sessionId } })
            .then(() => set("currentSession", sessionId))
        ))
    );
  }

  // deprecated
  fetch(sessionsIds) {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => (
          lockSessions(sessionsIds)
            .then(() => {
              if (!authToken) return [];
              return api_server.getSessions(login, authToken, sessionsIds);
            })
        ))
        .then(fetchedSessions => (
          fetchedSessions.reduce((sessionsUpdate, session) => ({ ...sessionsUpdate, [session.id]: session }), {})
        ))
        .then(sessionsUpdate => update("sessions", sessionsUpdate))
        .finally(() => releaseSessions(sessionsIds))
    );
  }

  fetchShort(sessionsIds) {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => (
          lockSessions(sessionsIds)
            .then(() => {
              if (!authToken) return [];
              return api_server.getSessionsDescription(login, authToken, sessionsIds);
            })
        ))
        .then(fetchedSessions => (
          fetchedSessions.reduce((sessionsUpdate, session) => ({ ...sessionsUpdate, [session.id]: { ...session, short: true } }), {})
        ))
        .then(sessionsUpdate => update("sessions", sessionsUpdate))
        .finally(() => releaseSessions(sessionsIds))
    );
  }

  delete(sessionsIds) { // TODO delete mutex
    // TODO clean file storage
    return (
      get("currentSession")
        .then((currentSession) => {
          if (currentSession && sessionsIds.includes(currentSession)) {
            return this.closeCurrentSession();
          }
          return Promise.resolve();
        })
        .then(() => api_profile.credentials())
        .then(({ login, authToken }) => {
          if (!authToken) {
            return (
              sessionsIds
                .reduce((sessionsUpdate, sessionId) => ({ ...sessionsUpdate, [sessionId]: null }), {})
            );
          }
          return (
            api_server.deleteSessions(login, authToken, sessionsIds)
              .then(() => (
                sessionsIds
                  .reduce((sessionsUpdate, sessionId) => ({ ...sessionsUpdate, [sessionId]: null }), {})
              ))
          );
        })
        .then(sessionsUpdate => update("sessions", sessionsUpdate))
    );
  }

  async exportSessions(sessionsIds) {
    console.log(sessionsIds);
    const sessions = await get("sessions");
    return lockSessions(sessionsIds)
      .then(() => sessionsIds.map(sessionId => sessions_resolveFilesForExport(sessions[sessionId])))
      .then(promises => Promise.all(promises))
      .then((sessionsData) => {
        const content = JSON.stringify(sessionsData);

        const date = new Date();
        const filename = `generated_page_${date.toISOString().replaceAll(/[-:.]/gi, "_")}.html`;
        const mimeType = "text/html";

        const blob = new Blob([content], { type: mimeType });

        const reader = new FileReader();
        reader.onload = () => {
          const buffer = reader.result;
          const blobUrl = `data:${blob.type};base64,${btoa(new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), ""))}`;
          // TODO add error handling & ondownloadstarted
          chrome.downloads.download({
            url: blobUrl,
            filename,
            saveAs: true,
            conflictAction: "uniquify",
          });
        };
        reader.readAsArrayBuffer(blob);
      })
      .finally(() => releaseSessions(sessionsIds));
  }

  importSessions(fileName) {
    console.log("import sessions", fileName);
    return get(fileName)
      .then((file) => {
        let sessions;
        try {
          sessions = JSON.parse(file);
        } catch {
        }
        if (sessions) {
          return Promise.all(sessions.map(async (session) => {
            const normalizedSession = await this.syncFilesAndGetNormalizedSession(session);
            const sessionId = esm_browser_v4();
            return (
              update("sessions", { [sessionId]: { ...normalizedSession, id: sessionId } })
            );
          }));
        }
        return Promise.resolve();
      })
      .finally(() => removeItem(fileName));
  }

  async saveCurrentSession() {
    const currentSessionId = await get("currentSession");
    const sessions = await get("sessions");

    if (typeof currentSessionId === "string" && currentSessionId !== "") {
      return (
        set("somethingInProgress", "savingSession")
          .then(() => lockSession(currentSessionId))
          .then(async () => {
            const data = sessions[currentSessionId];
            const sessionCurrentState = await this.getSessionState();

            const updatedSession = {
              ...data,
              ...sessionCurrentState,
            };
            const normalizedSession = await prepareSessionToSave(updatedSession);
            await this.syncSession(updatedSession);
            return (
              update("sessions", { [currentSessionId]: normalizedSession })
                .then(() => ({ oldSession: data, newSession: normalizedSession }))
            );
          })
          .finally(() => releaseSession(currentSessionId))
          .finally(() => set("somethingInProgress", ""))
      );
    }
    return Promise.resolve();
  }

  async closeCurrentSession(save = true) {
    return (
      (save ? this.saveCurrentSession() : Promise.resolve())
        .then(states => this.clearSessionState(states))
        .finally(() => set("currentSession", ""))
    );
  }

  async saveHomeSession() {
    return (
      set("somethingInProgress", "savingSession")
        .then(() => this.getSessionState())
        .then(state => set("homeSession", state))
        .then(() => this.clearSessionState())
        .finally(() => set("somethingInProgress", ""))
    );
  }

  restoreHomeSession() {
    return (
      get("currentSession")
        .then((currentSession) => {
          if (currentSession) {
            return this.closeCurrentSession();
          }
          return this.clearSessionState();
        })
        .then(() => get("homeSession"))
        .then(async (state) => {
          if (state.httpCache && chrome.diskCache) {
            /* eslint-disable-next-line no-param-reassign */
            state.httpCache = await Promise.all(state.httpCache.map(http.httpCacheEntryAtob)); // TODO !!!
          }
          return this._restoreSession(state);
        })
    );
  }

  async _restoreSession(session) {
    const {
      cookies,
      tabs,
      httpCache,
      hstsCache,
      faviconCache,
      localStoragesPlain,
    } = session;

    const tasks = [drivers_cookies.set(cookies)];

    if (httpCache && chrome.diskCache) {
      tasks.push(http.set(httpCache));
    }

    if (hstsCache && chrome.hstsCache) {
      tasks.push(hsts.set(hstsCache));
    }

    if (faviconCache && chrome.sqliteCache) {
      tasks.push(favicon.set(faviconCache));
    }

    if (localStoragesPlain && chrome.localStorages) {
      tasks.push(local_storage.set(localStoragesPlain));
    }

    await Promise.all(tasks);

    await api_tabs.closeAll();
    if (tabs.length) {
      await api_tabs.open(tabs);
    }
  }

  async restoreSession(sessionId) {
    return (
      set("somethingInProgress", "savingSession")
        .then(() => lockSession(sessionId))
        .then(async () => {
          const sessions = await get("sessions");
          let session = sessions[sessionId];
          if (session.short) {
            const { login, authToken } = await api_profile.credentials();
            const [_session] = await api_server.getSessions(login, authToken, [session.id]);
            session = _session;
            update("sessions", { [session.id]: session });
          }
          const fullSession = await sessions_resolveFiles(session);
          await this._restoreSession(fullSession);
          await set("currentSession", sessionId);
        })
        .finally(() => releaseSession(sessionId))
        .finally(() => set("somethingInProgress", ""))
    );
  }

  switchSession(sessionId) {
    return (
      get("currentSession")
        .then((currentSession) => {
          if (!currentSession) {
            return this.clearSessionState();
          }
          return Promise.resolve();
        })
        .then(() => (
          this.closeCurrentSession()
            .then(() => this.restoreSession(sessionId))
        ))
    );
  }

  async syncSession(session) {
    return (
      api_profile.credentials()
        .then(async ({ login, authToken }) => {
          if (!authToken) return null;
          const normalizedSession = await prepareSessionToSave(session);
          const hashes = sessions_getFiles(session);
          // we update session first, otherwise uploaded files would seem like orphans and would destroy
          return (
            api_server.updateSession(login, authToken, normalizedSession)
              .then(() => files.syncFiles(hashes))
          );
        })
    );
  }

  buy(itemId, count) {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return (
            api_server.buy(login, authToken, { itemId, count })
          );
        })
        .then(sessionsIds => this.fetch(sessionsIds))
    );
  }

  moveSessionsToItem(sessionsIds, itemId) {
    return (
      lockSessions(sessionsIds)
        .then(() => api_profile.credentials())
        .then(({ login, authToken }) => (
          api_server.patchSessions(login, authToken, sessionsIds, { itemId })
        ))
        .finally(() => releaseSessions(sessionsIds))
        .then(() => this.fetch(sessionsIds)) // TODO we should just patch sessions in place
    );
  }

  sendSessions(sessionsIds, to) {
    return (
      get("currentSession")
        .then((currentSession) => {
          if (currentSession && sessionsIds.includes(currentSession)) {
            return this.closeCurrentSession();
          }
          return Promise.resolve();
        })
        .then(() => lockSessions(sessionsIds))
        .then(() => api_profile.credentials())
        .then(({ login, authToken }) => (
          api_server.sendSessions(login, authToken, sessionsIds, to)
        ))
        .then(() => (
          sessionsIds
            .reduce((sessionsUpdate, sessionId) => ({ ...sessionsUpdate, [sessionId]: null }), {})
        ))
        .then(sessionsUpdate => update("sessions", sessionsUpdate))
        .finally(() => releaseSessions(sessionsIds))
    );
  }

  fetchOwnSessions() {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return (
            api_server.getOwnSessions(login, authToken)
          );
        })
        .then(sessionsIds => this.fetchShort(sessionsIds))
    );
  }

  clearAll() {

  }
}

const sessions = new Sessions();

/* harmony default export */ const api_sessions = (sessions);

;// CONCATENATED MODULE: ./src/background-script/api/items.js









class Items {
  createItem(itemData) {
    return (
      api_profile.credentials()
        .then(({ id, login, authToken }) => {
          const {
            title,
            description,
            sell,
            price,
            hold,
            capacity,
            active,
          } = itemData;

          const itemToCreate = {
            title,
            description,
            active,
            sell,
            price,
            hold,
            capacity,
            ownerId: id,
          };

          if (!authToken) {
            const itemId = esm_browser_v4();
            return update("items", { [itemId]: { ...itemToCreate, id: itemId } });
          }

          return (
            api_server.createItem(login, authToken, itemToCreate)
              .then(itemId => update("items", { [itemId]: { ...itemToCreate, id: itemId } }))
          );
        })
    );
  }

  fetchItem(itemId) {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => (
          lockItem(itemId)
            .then(() => {
              if (!authToken) return null;
              return api_server.getItem(login, authToken, itemId);
            })
        ))
        .then(item => item && update("items", { [itemId]: item }))
        .finally(() => releaseItem(itemId))
    );
  }

  fetchInfo(items) {
    const itemsIds = items.map(item => item.id);
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return {};
          return (
            api_server.getSessionsAmount(login, authToken, itemsIds)
              .then(response => (
                items.reduce(
                  (acc, item) => ({
                    ...acc,
                    [item.id]: {
                      ...item,
                      ...(response[item.id] || {}),
                    },
                  }),
                  {},
                )
              ))
          );
        })
    );
  }

  fetch(_itemsIds) {
    if (!_itemsIds) return Promise.resolve();
    const itemsIds = _itemsIds.filter(id => id);
    if (!itemsIds.length) return Promise.resolve();

    return (
      api_profile.credentials()
        .then(({ login, authToken }) => (
          lockItems(itemsIds)
            .then(() => {
              if (!authToken) return [];
              return api_server.getItems(login, authToken, itemsIds);
            })
        ))
        .then(items => this.fetchInfo(items))
        .then(items => update("items", items))
        .finally(() => releaseItems(itemsIds))
    );
  }

  fetchAllActive() {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return api_server.getAllActiveItems(login, authToken);
        })
        .then(items => this.fetchInfo(items))
        .then(items => update("items", items))
    );
  }

  async fetchBookmarked() {
    const profileData = await api_profile.get();
    const bookmarkedIds = Object.keys(profileData?.settings?.itemsView ?? {}).filter(id => profileData.settings.itemsView[id].bookmarked);
    if (!bookmarkedIds.length) return Promise.resolve();
    return this.fetch(bookmarkedIds);
  }

  fetchOwnItems() {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return api_server.getOwnItems(login, authToken);
        })
        .then(itemsIds => this.fetch(itemsIds))
    );
  }

  async updateItem(item) {
    const items = await get("items");
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => (
          lockItem(item.id)
            .then(() => {
              if (!authToken) return null;
              return api_server.updateItem(login, authToken, item);
            })
        ))
        .then(() => update("items", { [item.id]: { ...items[item.id], ...item } }))
        .finally(() => releaseItem(item.id))
    );
  }
}

const items = new Items();

/* harmony default export */ const api_items = (items);

;// CONCATENATED MODULE: ./src/background-script/api/users.js





class Users {
  getUsers(query) {
    return (
      api_profile.credentials()
        .then(({ login, authToken }) => (
          api_server.getUsers(login, authToken, query)
        ))
    );
  }

  fetch(query) {
    return (
      this
        .getUsers(query)
        .then(users => (
          api_profile.get()
            .then(profileData => [...users, { id: profileData.id, publicName: profileData.publicName }])
        ))
        .then(users => users.reduce((acc, user) => ({ ...acc, [user.id]: user }), {}))
        .then(users => update("users", users))
    );
  }
}

const users = new Users();

/* harmony default export */ const api_users = (users);

;// CONCATENATED MODULE: ./src/background-script/api/index.js









class Api {
  login(login, password) {
    return (
      api_profile.login(login, password)
        .then(() => this.fetchOwnProperties())
        .then(() => get("profile"))
        .then(profileData => update("users", { [profileData.id]: profileData }))
    );
  }

  async logout() {
    const on = await get("on");
    if (on) {
      await this.setOn(false);
    }
    await api_profile.logout();
  }

  fetchOwnProperties() {
    return (
      api_sessions.fetchOwnSessions()
        .then(() => api_items.fetchOwnItems())
        .then(() => get("sessions"))
        .then(ownSessions => Object.values(ownSessions).map(session => session.itemId))
        .then(itemsIds => api_items.fetch(itemsIds))
    );
  }

  async updateUsersInfo() {
    const savedItems = await get("items");
    const usersToResolve = (
      Object
        .values(savedItems)
        .map(item => item.ownerId)
        .filter((value, index, array) => array.indexOf(value) === index)
    );
    return api_users.fetch({ idsIn: usersToResolve });
  }

  async fetchActiveItems() {
    await api_items.fetchAllActive();
    return this.updateUsersInfo();
  }

  async fetchBookmarkedItems() {
    await api_items.fetchBookmarked();
    return this.updateUsersInfo();
  }

  async setOn(value) {
    if (value) {
      await api_sessions.saveHomeSession();
    } else {
      await api_sessions.restoreHomeSession();
    }
    return set("on", value);
  }

  switchSession(sessionId) {
    return (
      api_sessions.switchSession(sessionId)
        .then(() => api_profile.updateSessionSettings(sessionId, { touched: true }))
    );
  }

  buySessions(itemId, count) {
    return (
      api_sessions.buy(itemId, count)
        .finally(() => (
          api_profile.pullAccounts()
            .then(() => api_items.fetchItem(itemId))
        ))
    );
  }

  deleteSessions(sessionsIds) {
    return (
      api_sessions["delete"](sessionsIds)
        .then(() => api_profile.deleteSessionsSettings(sessionsIds))
        .then(() => deleteSessions(sessionsIds))
    );
  }

  clearAllData() {

  }
}

const api = new Api();

/* harmony default export */ const background_script_api = (api);

;// CONCATENATED MODULE: ./src/background-script/index.ts






const isGetMessage = (message) => {
    if ((message === null || message === void 0 ? void 0 : message.cmd) === "get")
        return true;
    return false;
};
const isSetMessage = (message) => {
    if ((message === null || message === void 0 ? void 0 : message.cmd) === "set")
        return true;
    return false;
};
const { runtime } = chrome;
const ctx = {
    listeners: [],
    addListener: (listener) => {
        ctx.listeners.push(listener);
    },
    removeListener: (listener) => {
        ctx.listeners = ctx.listeners.filter(registeredListener => registeredListener !== listener);
    },
};
// TODO rename session
const dispatcher = (message, sender, sendResponse) => {
    const emptyResponse = (promise) => (promise
        .then(() => sendResponse({}))
        .catch((error) => {
        console.log("ERROR!!!", error, message);
        return sendResponse({ error });
    }));
    const valueResponse = (promise) => (promise
        .then(result => sendResponse({ result }))
        .catch((error) => {
        console.log("ERROR!!!", error, message);
        return sendResponse({ error });
    }));
    if (isGetMessage(message)) {
        valueResponse(get(message.key));
        return true;
    }
    if (isSetMessage(message)) {
        emptyResponse(set(message.key, message.value));
        return true;
    }
    // TODO split this
    switch (message.cmd) {
        // storage
        case "getAllKeys":
            valueResponse(getAllKeys());
            break;
        case "removeItem":
            emptyResponse(removeItem(message.key));
            break;
        // sessions
        case "createSession":
            emptyResponse(api_sessions.createSession(message.sessionName));
            break;
        case "deleteSessions":
            emptyResponse(background_script_api.deleteSessions(message.sessionsIds));
            break;
        case "closeCurrentSession":
            emptyResponse(api_sessions.closeCurrentSession(message.save));
            break;
        case "exportSessions":
            emptyResponse(api_sessions.exportSessions(message.sessionsIds));
            break;
        case "importSessions":
            emptyResponse(api_sessions.importSessions(message.fileName));
            break;
        case "switchSession":
            emptyResponse(background_script_api.switchSession(message.sessionId));
            break;
        case "buySessions":
            emptyResponse(background_script_api.buySessions(message.itemId, message.count));
            break;
        case "moveSessionsToItem":
            emptyResponse(api_sessions.moveSessionsToItem(message.sessionsIds, message.itemId));
            break;
        case "sendSessions":
            emptyResponse(api_sessions.sendSessions(message.sessionsIds, message.to));
            break;
        case "changeSessionsTouchedStatus":
            emptyResponse(api_profile.changeSessionsTouchedStatus(message.sessionsIds, message.touched));
            break;
        // items
        case "createItem":
            emptyResponse(api_items.createItem(message.item));
            break;
        case "updateItem":
            emptyResponse(api_items.updateItem(message.item));
            break;
        case "fetchActiveItems":
            emptyResponse(background_script_api.fetchActiveItems());
            break;
        case "fetchBookmarkedItems":
            emptyResponse(background_script_api.fetchBookmarkedItems());
            break;
        // profile
        case "signUp":
            valueResponse(api_profile.signup(message.login, message.password));
            break;
        case "login":
            emptyResponse(background_script_api.login(message.login, message.password));
            break;
        case "logout":
            emptyResponse(background_script_api.logout());
            break;
        case "updateProfile":
            emptyResponse(api_profile.push(message.update));
            break;
        case "sendMoney":
            emptyResponse(api_profile.sendMoney(message.senderId, message.senderAccount, message.receiverId, message.receiverAccount, message.amount));
            break;
        case "updateBalance":
            emptyResponse(api_profile.pullAccounts());
            break;
        case "getUsers":
            valueResponse(api_users.getUsers(message.query));
            break;
        case "setOn":
            emptyResponse(background_script_api.setOn(message.value));
            break;
        // env
        default:
            console.log("UNREGISTERED MESSAGE!!!", message, ctx.listeners);
            ctx.listeners.some(listener => listener(message));
    }
    return true;
};
runtime.onMessage.addListener(dispatcher);

/******/ })()
;