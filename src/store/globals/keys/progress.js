import getSyncAction from "src/store/globals/get-sync-action";
import globalStorage from "src/store/globals/global-storage";

const defaultValue = 0;
const name = "somethingInProgress";

const migrations = {
  name,
  ups: [
    {
      v: 1,
      up: (storage, currentValue) => {
        if (typeof currentValue !== "number") {
          return storage.set(name, defaultValue);
        }
        return null;
      },
    },
  ],
};

/* REDUX */
const actionsTypes = {
  SET_PROGRESS: "SET_PROGRESS",
};

const actions = {
  _setProgress(value) {
    return { type: actionsTypes.SET_PROGRESS, value };
  },
  syncProgress:
    () => getSyncAction(name, actions._setProgress),
  setProgress(value) {
    return async (dispatch) => {
      globalStorage.set(name, value);
      dispatch(actions._setProgress(value));
    };
  },
};

const reducers = {
  [actionsTypes.SET_PROGRESS]: (state, action) => (
    { ...state, progress: action.value }
  ),
};

const getSlice = (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncProgress()));
  store.dispatch(actions.syncProgress());

  return {
    setProgress: value => dispatch(actions.setProgress(value)),
  };
};

export default {
  migrations,
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
