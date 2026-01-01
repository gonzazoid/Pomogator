import getSyncAction from "popup/store/globals/get-sync-action";
import globalStorage from "popup/store/globals/global-storage";

const defaultValue = {};
const name = "users";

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
  SET_USERS: "SET_USERS",
};

const actions = {
  _setUsers(users) {
    return { type: actionsTypes.SET_USERS, value: users };
  },
  syncUsers:
    () => getSyncAction(name, actions._setUsers),
  setUsers(users) {
    return async (dispatch) => {
      globalStorage.set(name, users);
      dispatch(actions._setUsers(users));
    };
  },
};

const reducers = {
  [actionsTypes.SET_USERS]: (state, action) => (
    { ...state, users: action.value }
  ),
};

const getSlice = (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncUsers()));
  store.dispatch(actions.syncUsers());

  return {
    setUsers: value => dispatch(actions.setUsers(value)),
  };
};

export default {
  migrations,
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
