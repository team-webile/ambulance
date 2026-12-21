import { ViewTypes } from "@/src/types/stylesheetTypes";
import React from "react";
import { Image as Img } from "react-native";

type ImageProps = {
  resizeMode?: "cover" | "contain" | "stretch" | "repeat" | "center";
  alt?: string;
  source:
    | {
        uri: string;
      }
    | "string";
  [key: string]: any;
} & ViewTypes;

const Image: React.FC<ImageProps> = ({ resizeMode, source, alt, ...props }) => {
  return (
    <Img
      style={{ ...props }}
      resizeMode={resizeMode}
      source={source}
      alt={alt}
    />
  );
};
export default React.memo(Image);
