import getSyncAction from "popup/store/globals/get-sync-action";
import globalStorage from "popup/store/globals/global-storage";

const defaultValue = {};
const name = "sessions";

const migrations = {
  name,
  ups: [
    {
      v: 1,
      up: (storage, currentValue) => {
        if (typeof currentValue !== "object" || currentValue === null) {
          return storage.set(name, defaultValue);
        }
        return null;
      },
    },
  ],
};

/* REDUX */
const actionsTypes = {
  SET_SESSIONS: "SET_SESSIONS",
};

const actions = {
  _setSessions(sessions) {
    return { type: actionsTypes.SET_SESSIONS, value: sessions };
  },
  syncSessions:
    () => getSyncAction(name, actions._setSessions),
  setSessions(sessions) {
    return async (dispatch) => {
      globalStorage.set(name, sessions);
      dispatch(actions._setSessions(sessions));
    };
  },
};

const reducers = {
  [actionsTypes.SET_SESSIONS]: (state, action) => (
    { ...state, sessions: action.value }
  ),
};

const getSlice = (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncSessions()));
  store.dispatch(actions.syncSessions());

  return {
    setSessions: value => dispatch(actions.setSessions(value)),
    updateSessions: (update) => {
      const { sessions } = store.getState();
      dispatch(actions.setSessions({ ...sessions, ...update }));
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
