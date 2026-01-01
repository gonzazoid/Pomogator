import {
  get,
  set,
  update,
} from "./utils/storage";

import * as mutexTable from "./mutex-table";

import profile from "./profile";
import sessions from "./sessions";
import items from "./items";
import users from "./users";

class Api {
  login(login, password) {
    const holder = this;

    return (
      profile
        .login(login, password)
        .then(() => holder.fetchOwnProperties())
        .then(() => get("profile"))
        .then(profileData => update("users", { [profileData.id]: profileData }))
    );
  }

  async logout() {
    const on = await get("on");
    if (on) {
      await this.setOn(false);
    }
    await profile.logout();
  }

  fetchOwnProperties() {
    return (
      sessions
        .fetchOwnSessions()
        .then(() => items.fetchOwnItems())
        .then(() => get("sessions"))
        .then(ownSessions => Object.values(ownSessions).map(session => session.itemId))
        .then(itemsIds => items.fetch(itemsIds))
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
    return users.fetch({ idsIn: usersToResolve });
  }

  async fetchActiveItems() {
    await items.fetchAllActive();
    return this.updateUsersInfo();
  }

  async fetchBookmarkedItems() {
    await items.fetchBookmarked();
    return this.updateUsersInfo();
  }

  async setOn(value) {
    if (value) {
      await sessions.saveHomeSession();
    } else {
      await sessions.restoreHomeSession();
    }
    return set("on", value);
  }

  switchSession(sessionId) {
    return (
      sessions.switchSession(sessionId)
        .then(() => profile.updateSessionSettings(sessionId, { touched: true }))
    );
  }

  buySessions(itemId, count) {
    return (
      sessions.buy(itemId, count)
        .finally(() => (
          profile.pullAccounts()
            .then(() => items.fetchItem(itemId))
        ))
    );
  }

  deleteSessions(sessionsIds) {
    return (
      sessions.delete(sessionsIds)
        .then(() => profile.deleteSessionsSettings(sessionsIds))
        .then(() => mutexTable.deleteSessions(sessionsIds))
    );
  }
}

const api = new Api();

export default api;
