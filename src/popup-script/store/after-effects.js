import { afterEffects as globalAfterEffects } from "./globals";
import { afterEffects as localAfterEffects } from "./locals";

export default [
  ...globalAfterEffects,
  ...localAfterEffects,
];
