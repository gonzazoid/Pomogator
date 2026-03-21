import globalStorage from "./global-storage";

export default (name, setter, callback) => (
  async (dispatch) => {
    const storedValue = await globalStorage.get(name);
    dispatch(setter(storedValue));
    if (callback) callback(storedValue);
  }
);
