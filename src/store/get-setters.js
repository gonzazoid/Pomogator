import { slices as globalSlices } from "./globals";
import { slices as localSlices } from "./locals";

export default async (store) => {
  const globalSlice = globalSlices.map(getSlice => getSlice(store));
  const localSlice = localSlices.map(getSlice => getSlice(store));
  return {
    ...(await Promise.all(globalSlice)).reduce((slice, key) => ({ ...slice, ...key }), {}),
    ...(await Promise.all(localSlice)).reduce((slice, key) => ({ ...slice, ...key }), {}),
  };
};
