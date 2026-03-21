const onlyUnique = (value, index, array) => array.indexOf(value) === index;

/* REDUX */
const actionsTypes = {
  SET_SELECTED_SESSIONS: "SET_SELECTED_SESSIONS",
};

const actions = {
  setSelectedSessions: value => ({ type: actionsTypes.SET_SELECTED_SESSIONS, value }),
};

const reducers = {
  [actionsTypes.SET_SELECTED_SESSIONS]: (state, action) => ({ ...state, selectedSessions: action.value }),
};

const getSlice = store => ({
  setSelectedSessions: value => store.dispatch(actions.setSelectedSessions(value)),
  resetSelectedSessions: () => store.dispatch(actions.setSelectedSessions([])),
  addToSelectedSessions: (sessionId) => {
    const selectedSessions = store.getState().selectedSessions ?? [];
    const newSelectedSessions = [...selectedSessions, sessionId].filter(onlyUnique);
    store.dispatch(actions.setSelectedSessions(newSelectedSessions));
    console.log("SELECTED SESSIONS!!!", newSelectedSessions);
  },
  removeFromSelectedSessions: (sessionId) => {
    const selectedSessions = store.getState().selectedSessions ?? [];
    const newSelectedSessions = [...selectedSessions].filter(selectedSessionId => sessionId !== selectedSessionId);
    store.dispatch(actions.setSelectedSessions(newSelectedSessions));
    console.log("SELECTED SESSIONS!!!", newSelectedSessions);
  },
  isSelectedSession: (sessionId) => {
    const selectedSessions = store.getState().selectedSessions ?? [];
    return selectedSessions.includes(sessionId);
  },
});

export default {
  actionsTypes,
  actions,
  reducers,
  getSlice,
};
