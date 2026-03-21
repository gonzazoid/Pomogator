import EventEmitter from "eventemitter3";

/* REDUX */
const getSlice = () => ({
  eventRouter: new EventEmitter(),
});

export default {
  getSlice,
};
