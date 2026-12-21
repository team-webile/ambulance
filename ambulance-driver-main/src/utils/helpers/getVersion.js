import { isIOS } from "./pixelDimension";

export default getVersion = () => {
  return isIOS ? "1.0" : "1.0";
};
