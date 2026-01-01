import globals from "./globals-list";

import getSyncAction from "./get-sync-action";

const actionsTypes = (
  globals
    .map(module => module.actionsTypes)
    .filter(_actionsTypes => !!_actionsTypes)
    .reduce((acc, _actionsTypes) => ({ ...acc, ..._actionsTypes }), {})
);

const actions = (
  globals
    .map(module => module.actions)
    .filter(_actions => !!_actions)
    .reduce((acc, _actions) => ({ ...acc, ..._actions }), {})
);

const reducers = (
  globals
    .map(module => module.reducers)
    .filter(_reducers => !!_reducers)
    .reduce((acc, _reducers) => ({ ...acc, ..._reducers }), {})
);

const slices = (
  globals
    .map(module => module.getSlice)
    .filter(_getSlice => !!_getSlice)
);

const selectors = (
  globals
    .map(module => module.selectors)
    .filter(_selectors => !!_selectors)
    .reduce((acc, _selectors) => ({ ...acc, ..._selectors }), {})
);

const afterEffects = (
  globals
    .map(module => module.after)
    .filter(_after => !!_after)
);

export {
  reducers,
  actionsTypes,
  actions,
  getSyncAction,
  slices,
  selectors,
  afterEffects,
};
