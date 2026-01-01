import { selectors as globalSelectors } from "./globals";
import { selectors as localSelectors } from "./locals";

export default {
  ...globalSelectors,
  ...localSelectors,
};
