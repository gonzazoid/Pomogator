import { actionsTypes } from "./actions";
import { reducers as globalReducers } from "./globals";
import { reducers as localReducers } from "./locals";

const initialState = {
  currentSession: "",
  sessions: {},
  profile: {},
  items: {},
  users: {},
};

const reducers = {
  ...globalReducers,
  ...localReducers,
  [actionsTypes.SET_ALL]: (state, action) => ({ ...state, ...action.value }),
};

const reducer = (state, action) => {
  if (typeof state === "undefined") {
    return initialState;
  }
  return action.type in reducers ? reducers[action.type](state, action) : state;
};

export default reducer;
