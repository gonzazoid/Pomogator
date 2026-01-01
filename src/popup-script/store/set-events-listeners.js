import listeners from "./event-listeners";

export default (eventRouter, store) => {
  const registerListener = (desc) => {
    const {
      name,
      handler,
    } = desc;
    eventRouter.on(name, handler(store, eventRouter));
  };

  listeners.forEach((listener) => {
    if (Array.isArray(listener)) {
      listener.forEach(registerListener);
    } else registerListener(listener);
  });

  eventRouter.on("someFuckingEvent", (/* fuckingEvent */) => {
    // console.log(fuckingEvent);
  });
};
