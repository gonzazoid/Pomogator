import locals from "./locals-list";

const actionsTypes = (
  locals
    .map(module => module.actionsTypes)
    .filter(_actionsTypes => !!_actionsTypes)
    .reduce((acc, _actionsTypes) => ({ ...acc, ..._actionsTypes }), {})
);

const actions = (
  locals
    .map(module => module.actions)
    .filter(_actions => !!_actions)
    .reduce((acc, _actions) => ({ ...acc, ..._actions }), {})
);

const reducers = (
  locals
    .map(module => module.reducers)
    .filter(_reducers => !!_reducers)
    .reduce((acc, _reducers) => ({ ...acc, ..._reducers }), {})
);

const slices = (
  locals
    .map(module => module.getSlice)
    .filter(_getSlice => !!_getSlice)
);

const selectors = (
  locals
    .map(module => module.selectors)
    .filter(_selectors => !!_selectors)
    .reduce((acc, _selectors) => ({ ...acc, ..._selectors }), {})
);

const afterEffects = (
  locals
    .map(module => module.after)
    .filter(_after => !!_after)
);

export {
  reducers,
  actionsTypes,
  actions,
  slices,
  selectors,
  afterEffects,
};
