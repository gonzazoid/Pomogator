import { useSelector } from "react-redux";

import selectors from "popup/store/get-selectors";

export default (keys) => {
  const getStateProps = (state) => {
    const result = {};
    keys.forEach((key) => {
      result[key] = selectors[key] ? selectors[key](state) : state[key];
    });
    return result;
  };
  return useSelector(getStateProps);
};
