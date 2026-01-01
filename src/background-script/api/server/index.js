// import config from "generated/config";

/* eslint-disable-next-line no-undef */
const backendDomain = BACKEND_DOMAIN; // DefinePlugin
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

export default server;
