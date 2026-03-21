import { v4 as uuidv4 } from "uuid";

import tabsCtrl from "./tabs";

import cookiesCtrl from "./drivers/cookies";
import files from "./drivers/files";
import http from "./drivers/http";
import hsts from "./drivers/hsts";
import favicon from "./drivers/favicon";
import localStorageRaw from "./drivers/local-storage";

import {
  get,
  set,
  update,
  removeItem,
} from "./utils/storage";

import server from "./server";

import {
  lockSession,
  releaseSession,
  lockSessions,
  releaseSessions,
} from "./mutex-table";

import profile from "./profile";

const prepareSessionToSave = async (session) => {
  if (!session.httpCache) return session;
  return ({
    ...session,
    httpCache: await http.prepareToSave(session.httpCache),
  });
};

const getFiles = (session) => {
  if (!session.httpCache) return [];
  return http.getFiles(session.httpCache);
};

const resolveFiles = async (session) => {
  if (!session.httpCache) return session;

  return {
    ...session,
    httpCache: await http.resolveFiles(session.httpCache),
  };
};

const resolveFilesForExport = async (session) => {
  if (!session.httpCache) return session;

  return {
    ...session,
    httpCache: await http.resolveFilesForExport(session.httpCache),
  };
};

class Sessions {
  async getSessionState() {
    const tabs = await tabsCtrl.getAll();
    await tabsCtrl.closeAll();

    const data = {
      tabs,
    };

    const tasks = [];
    tasks.push(cookiesCtrl.get());
    tasks.push(chrome.diskCache ? http.get() : null);
    tasks.push(chrome.hstsCache ? hsts.get() : null);
    tasks.push(chrome.sqliteCache ? favicon.get() : null);
    tasks.push(chrome.localStorages ? localStorageRaw.get() : null);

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
    const hashes = getFiles(fullSession);
    await files.syncFiles(hashes); // TODO make it as task
    const normalizedSession = await prepareSessionToSave(fullSession);
    return normalizedSession;
  }

  async clearSessionState(states) {
    return (
      set("somethingInProgress", "savingSession")
        .then(async () => {
          await tabsCtrl.closeAll();
          const tasks = [cookiesCtrl.clear()];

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
            tasks.push(localStorageRaw.clear());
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
    } = await profile.credentials();

    const tabs = await tabsCtrl.getAll();
    const data = {
      ownerId: id,
      title: sessionName,
      tabs,
      ...sessionData,
    };

    const normalizedSession = await this.syncFilesAndGetNormalizedSession(data);

    if (!authToken) {
      const sessionId = uuidv4();
      return (
        update("sessions", { [sessionId]: { ...normalizedSession, id: sessionId } })
          .then(() => set("currentSession", sessionId))
      );
    }

    return (
      server.createSession(login, authToken, normalizedSession)
        .then(sessionId => (
          update("sessions", { [sessionId]: { ...normalizedSession, id: sessionId } })
            .then(() => set("currentSession", sessionId))
        ))
    );
  }

  // deprecated
  fetch(sessionsIds) {
    return (
      profile.credentials()
        .then(({ login, authToken }) => (
          lockSessions(sessionsIds)
            .then(() => {
              if (!authToken) return [];
              return server.getSessions(login, authToken, sessionsIds);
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
      profile.credentials()
        .then(({ login, authToken }) => (
          lockSessions(sessionsIds)
            .then(() => {
              if (!authToken) return [];
              return server.getSessionsDescription(login, authToken, sessionsIds);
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
        .then(() => profile.credentials())
        .then(({ login, authToken }) => {
          if (!authToken) {
            return (
              sessionsIds
                .reduce((sessionsUpdate, sessionId) => ({ ...sessionsUpdate, [sessionId]: null }), {})
            );
          }
          return (
            server
              .deleteSessions(login, authToken, sessionsIds)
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
      .then(() => sessionsIds.map(sessionId => resolveFilesForExport(sessions[sessionId])))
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
            const sessionId = uuidv4();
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

    const tasks = [cookiesCtrl.set(cookies)];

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
      tasks.push(localStorageRaw.set(localStoragesPlain));
    }

    await Promise.all(tasks);

    await tabsCtrl.closeAll();
    if (tabs.length) {
      await tabsCtrl.open(tabs);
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
            const { login, authToken } = await profile.credentials();
            const [_session] = await server.getSessions(login, authToken, [session.id]);
            session = _session;
            update("sessions", { [session.id]: session });
          }
          const fullSession = await resolveFiles(session);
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
      profile.credentials()
        .then(async ({ login, authToken }) => {
          if (!authToken) return null;
          const normalizedSession = await prepareSessionToSave(session);
          const hashes = getFiles(session);
          // we update session first, otherwise uploaded files would seem like orphans and would destroy
          return (
            server.updateSession(login, authToken, normalizedSession)
              .then(() => files.syncFiles(hashes))
          );
        })
    );
  }

  buy(itemId, count) {
    return (
      profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return (
            server
              .buy(login, authToken, { itemId, count })
          );
        })
        .then(sessionsIds => this.fetch(sessionsIds))
    );
  }

  moveSessionsToItem(sessionsIds, itemId) {
    return (
      lockSessions(sessionsIds)
        .then(() => profile.credentials())
        .then(({ login, authToken }) => (
          server
            .patchSessions(login, authToken, sessionsIds, { itemId })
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
        .then(() => profile.credentials())
        .then(({ login, authToken }) => (
          server
            .sendSessions(login, authToken, sessionsIds, to)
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
      profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return (
            server
              .getOwnSessions(login, authToken)
          );
        })
        .then(sessionsIds => this.fetchShort(sessionsIds))
    );
  }

  clearAll() {

  }
}

const sessions = new Sessions();

export default sessions;
