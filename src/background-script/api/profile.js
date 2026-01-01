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

import {
  get,
  set,
  update,
  removeItem,
} from "./utils/storage";

import server from "./server";

import { lockProfile, releaseProfile } from "./mutex-table";

class Profile {
  constructor() { // TODO memory leak
    const holder = this;
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.profile) {
        holder.profile = changes.profile.newValue;
      }
    });
  }

  login(login, password) {
    const holder = this;
    return (
      lockProfile()
        .then(() => server.login(login, password))
        .then(profile => set("profile", profile))
        .then(() => holder.pullAccounts(true))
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
    const holder = this;
    return (
      this.credentials()
        .then(({ login, authToken }) => (
          lockProfile()
            .then(() => server.logout(login, authToken))
        ))
        .then(() => { holder.profile = undefined; })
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
        .then(() => server.signup(login, password))
        .then(profile => set("profile", profile))
        .finally(() => releaseProfile())
    );
  }

  push(updateData, transit = false) {
    return (
      this.credentials()
        .then(({ login, authToken }) => (
          (transit ? Promise.resolve() : lockProfile())
            .then(() => server.updateUser(login, authToken, updateData))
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
            .then(() => server.getUser(login, authToken, id))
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
            .then(() => server.getAccounts(login, authToken, id))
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
    const holder = this;

    return (
      lockProfile()
        .then(() => holder.credentials())
        .then(({ login, authToken }) => server.sendMoney(
          login,
          authToken,
          senderId,
          senderAccount,
          receiverId,
          receiverAccount,
          amount,
        ))
        .then(() => holder.pullAccounts(true))
        .finally(() => releaseProfile())
    );
  }

  updateSessionSettings(sessionId, updateData) {
    const holder = this;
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
        .then(newSettings => holder.push(newSettings, true))
        .finally(() => releaseProfile())
    );
  }

  changeSessionsTouchedStatus(sessionsIds, touched) {
    const holder = this;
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
        .then(newSettings => holder.push(newSettings, true))
        .finally(() => releaseProfile())
    );
  }

  deleteSessionsSettings(sessionsIds) {
    const holder = this;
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
        .then(newSettings => holder.push(newSettings, true))
        .finally(() => releaseProfile())
    );
  }
}

const profile = new Profile();

export default profile;
