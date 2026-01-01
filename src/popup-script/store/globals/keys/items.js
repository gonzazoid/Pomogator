import getSyncAction from "popup/store/globals/get-sync-action";
import globalStorage from "popup/store/globals/global-storage";

const defaultValue = {};
const name = "items";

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
  SET_ITEMS: "SET_ITEMS",
};

const actions = {
  _setItems(items) {
    return { type: actionsTypes.SET_ITEMS, value: items };
  },
  syncItems:
    () => getSyncAction(name, actions._setItems),
  setItems(items) {
    return async (dispatch) => {
      globalStorage.set(name, items);
      dispatch(actions._setItems(items));
    };
  },
};

const reducers = {
  [actionsTypes.SET_ITEMS]: (state, action) => (
    { ...state, items: action.value }
  ),
};

const getSlice = (store) => {
  const dispatch = store.dispatch.bind(store);

  globalStorage.observe(name, () => store.dispatch(actions.syncItems()));
  store.dispatch(actions.syncItems());

  return {
    setItems: value => dispatch(actions.setItems(value)),
  };
};

export default {
  migrations,
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
