import getSyncAction from "popup/store/globals/get-sync-action";
import globalStorage from "popup/store/globals/global-storage";

const defaultValue = "";
const name = "currentSession";

const migrations = {
  name,
  ups: [
    {
      v: 1,
      up: (storage, currentValue) => {
        if (typeof currentValue !== "string") {
          return storage.set(name, defaultValue);
        }
        return null;
      },
    },
  ],
};

/* REDUX */
const actionsTypes = {
  SET_CURRENT_SESSION: "SET_CURRENT_SESSION",
};

const actions = {
  _setCurrentSession(sessionName) {
    return { type: actionsTypes.SET_CURRENT_SESSION, value: sessionName };
  },
  syncCurrentSession:
    () => getSyncAction(name, actions._setCurrentSession),
  setCurrentSession(sessionName) {
    return async (dispatch) => {
      globalStorage.set(name, sessionName);
      dispatch(actions._setCurrentSession(sessionName));
    };
  },
};

const reducers = {
  [actionsTypes.SET_CURRENT_SESSION]: (state, action) => (
    { ...state, currentSession: action.value }
  ),
};

const getSlice = (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncCurrentSession()));
  store.dispatch(actions.syncCurrentSession());

  return {
    setCurrentSession: value => dispatch(actions.setCurrentSession(value)),
  };
};

export default {
  migrations,
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
