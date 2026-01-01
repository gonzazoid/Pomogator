export default {
  name: "getState",
  handler: (store, eventRouter) => () => {
    const state = store.getState();
    eventRouter.emit("state", state);
  },
};
