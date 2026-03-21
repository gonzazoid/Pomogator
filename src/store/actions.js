const actionsTypes = {
  SET_ALL: "SET_ALL",
};

const actions = {
  setAll(all) {
    return { type: actionsTypes.SET_ALL, value: all };
  },
};

export { actions, actionsTypes };
