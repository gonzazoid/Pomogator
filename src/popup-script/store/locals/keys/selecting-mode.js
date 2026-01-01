/* REDUX */
const actionsTypes = {
  SET_SELECTING_MODE: "SET_SELECTING_MODE",
};

const actions = {
  setSelectingMode: value => ({ type: actionsTypes.SET_SELECTING_MODE, value }),
};

const reducers = {
  [actionsTypes.SET_SELECTING_MODE]: (state, action) => ({ ...state, selectingMode: action.value }),
};

const getSlice = store => ({
  setSelectingMode: value => store.dispatch(actions.setSelectingMode(value)),
});

export default {
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
