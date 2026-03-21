import api from "./api";

import profile from "./api/profile";
import items from "./api/items";
import sessions from "./api/sessions";
import users from "./api/users";

import {
  get,
  set,
  getAllKeys,
  removeItem,
} from "./api/utils/storage";

type GetMessage = {
  cmd: "get";
  key: string;
}

const isGetMessage = (message: any): message is GetMessage => {
  if (message?.cmd === "get") return true;
  return false;
};

type SetMessage = {
  cmd: "set";
  key: string;
  value: any;
}

const isSetMessage = (message: any): message is SetMessage => {
  if (message?.cmd === "set") return true;
  return false;
};

const { runtime } = chrome;

// listener gets message and returns boolen
// if true - chain cancels
// if false - try next listener
type CTX = {
  listeners: Array<((arg: any) => boolean)>;
  addListener: (listener: ((arg: any) => boolean)) => void;
  removeListener: (listener: ((arg: any) => any)) => void;
}

const ctx: CTX = {
  listeners: [],
  addListener: (listener) => {
    ctx.listeners.push(listener);
  },
  removeListener: (listener) => {
    ctx.listeners = ctx.listeners.filter(registeredListener => registeredListener !== listener);
  },
};

// TODO rename session
const dispatcher = (message: any, sender: chrome.runtime.MessageSender, sendResponse: (response: any) => void) => {
  const emptyResponse = (promise: Promise<any>) => (
    promise
      .then(() => sendResponse({}))
      .catch((error: string) => {
        console.log("ERROR!!!", error, message);
        return sendResponse({ error });
      })
  );
  const valueResponse = (promise: Promise<any>) => (
    promise
      .then(result => sendResponse({ result }))
      .catch((error: string) => {
        console.log("ERROR!!!", error, message);
        return sendResponse({ error });
      })
  );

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
    emptyResponse(sessions.createSession(message.sessionName));
    break;
  case "deleteSessions":
    emptyResponse(api.deleteSessions(message.sessionsIds));
    break;
  case "closeCurrentSession":
    emptyResponse(sessions.closeCurrentSession(message.save));
    break;
  case "exportSessions":
    emptyResponse(sessions.exportSessions(message.sessionsIds));
    break;
  case "importSessions":
    emptyResponse(sessions.importSessions(message.fileName));
    break;
  case "switchSession":
    emptyResponse(api.switchSession(message.sessionId));
    break;
  case "buySessions":
    emptyResponse(api.buySessions(message.itemId, message.count));
    break;
  case "moveSessionsToItem":
    emptyResponse(sessions.moveSessionsToItem(message.sessionsIds, message.itemId));
    break;
  case "sendSessions":
    emptyResponse(sessions.sendSessions(message.sessionsIds, message.to));
    break;
  case "changeSessionsTouchedStatus":
    emptyResponse(profile.changeSessionsTouchedStatus(message.sessionsIds, message.touched));
    break;
  // items
  case "createItem":
    emptyResponse(items.createItem(message.item));
    break;
  case "updateItem":
    emptyResponse(items.updateItem(message.item));
    break;
  case "fetchActiveItems":
    emptyResponse(api.fetchActiveItems());
    break;
  case "fetchBookmarkedItems":
    emptyResponse(api.fetchBookmarkedItems());
    break;
  // profile
  case "signUp":
    valueResponse(profile.signup(message.login, message.password));
    break;
  case "login":
    emptyResponse(api.login(message.login, message.password));
    break;
  case "logout":
    emptyResponse(api.logout());
    break;
  case "updateProfile":
    emptyResponse(profile.push(message.update));
    break;

  case "sendMoney":
    emptyResponse(
      profile.sendMoney(
        message.senderId,
        message.senderAccount,
        message.receiverId,
        message.receiverAccount,
        message.amount,
      ),
    );
    break;

  case "updateBalance":
    emptyResponse(profile.pullAccounts());
    break;
  case "getUsers":
    valueResponse(users.getUsers(message.query));
    break;
  case "setOn":
    emptyResponse(api.setOn(message.value));
    break;
  // env
  default:
    console.log("UNREGISTERED MESSAGE!!!", message, ctx.listeners);
    ctx.listeners.some(listener => listener(message));
  }
  return true;
};

runtime.onMessage.addListener(dispatcher);
