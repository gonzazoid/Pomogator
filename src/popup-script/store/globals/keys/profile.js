import getSyncAction from "popup/store/globals/get-sync-action";
import globalStorage from "popup/store/globals/global-storage";

const defaultValue = {};
const name = "profile";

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
  SET_PROFILE: "SET_PROFILE",
};

const actions = {
  _setProfile(profile) {
    return { type: actionsTypes.SET_PROFILE, value: profile };
  },
  syncProfile:
    () => getSyncAction(name, actions._setProfile),
  setProfile(profile) {
    return async (dispatch) => {
      globalStorage.set(name, profile);
      dispatch(actions._setProfile(profile));
    };
  },
};

const reducers = {
  [actionsTypes.SET_PROFILE]: (state, action) => (
    { ...state, profile: action.value }
  ),
};

const getSlice = async (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncProfile()));
  await store.dispatch(actions.syncProfile());

  return {
    setProfile: value => dispatch(actions.setProfile(value)),
    updateProfile: (partial) => {
      const { profile } = store.getState();
      dispatch(actions.setProfile({ ...profile, ...partial }));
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
