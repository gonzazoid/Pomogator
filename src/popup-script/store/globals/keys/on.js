import getSyncAction from "popup/store/globals/get-sync-action";
import globalStorage from "popup/store/globals/global-storage";

const defaultValue = false;
const name = "on";

const migrations = {
  name,
  ups: [
    {
      v: 1,
      up: (storage, currentValue) => {
        if (typeof currentValue !== "boolean") {
          return storage.set(name, defaultValue);
        }
        return null;
      },
    },
  ],
};

/* REDUX */
const actionsTypes = {
  SET_ON: "SET_ON",
};

const actions = {
  _setOn(value) {
    return { type: actionsTypes.SET_ON, value };
  },
  syncOn:
    () => getSyncAction(name, actions._setOn),
  setOn(value) {
    return async (dispatch) => {
      globalStorage.set(name, value);
      dispatch(actions._setOn(value));
    };
  },
};

const reducers = {
  [actionsTypes.SET_ON]: (state, action) => (
    { ...state, on: action.value }
  ),
};

const getSlice = (store) => {
  // const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncOn()));
  store.dispatch(actions.syncOn());

  return {
    setOn: (value) => {
      const payload = {
        cmd: "setOn",
        value,
      };
      return chrome.runtime.sendMessage(payload);
    },
  };
};

export default {
  migrations,
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
