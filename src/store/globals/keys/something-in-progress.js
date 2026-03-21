import getSyncAction from "src/store/globals/get-sync-action";
import globalStorage from "src/store/globals/global-storage";

const defaultValue = "";
const name = "somethingInProgress";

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
  SET_SOMETHING_IN_PROGRESS: "SET_SOMETHING_IN_PROGRESS",
};

const actions = {
  _setSomethingInProgress(value) {
    return { type: actionsTypes.SET_SOMETHING_IN_PROGRESS, value };
  },
  syncSomethingInProgress:
    () => getSyncAction(name, actions._setSomethingInProgress),
  setSomethingInProgress(value) {
    return async (dispatch) => {
      globalStorage.set(name, value);
      dispatch(actions._setSomethingInProgress(value));
    };
  },
};

const reducers = {
  [actionsTypes.SET_SOMETHING_IN_PROGRESS]: (state, action) => (
    { ...state, somethingInProgress: action.value }
  ),
};

const getSlice = (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncSomethingInProgress()));
  store.dispatch(actions.syncSomethingInProgress());

  return {
    setSomethingInProgress: value => dispatch(actions.setSomethingInProgress(value)),
  };
};

export default {
  migrations,
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
