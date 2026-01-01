import { Mutex } from "async-mutex";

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

export {
  lockProfile,
  releaseProfile,
  lockSession,
  releaseSession,
  lockSessions,
  releaseSessions,
  deleteSessions,
  lockItem,
  releaseItem,
  lockItems,
  releaseItems,
};
