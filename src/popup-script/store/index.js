import { createStore, applyMiddleware } from "redux";
import thunk from "redux-thunk";

import runMigrations from "./globals/migrations";

import reducer from "./reducers";
import { actions } from "./actions";
import getSetters from "./get-setters";
import afterEffects from "./after-effects";

import setEventListeners from "./set-events-listeners";

/* eslint-disable-next-line func-names */
export default async function () {
  await runMigrations();
  const store = createStore(reducer, applyMiddleware(thunk));
  const setters = await getSetters(store);
  store.dispatch(actions.setAll(setters));

  afterEffects.forEach(afterEffect => afterEffect(store));

  const {
    eventRouter,
  } = store.getState();

  setEventListeners(eventRouter, store);

  return store;
}
