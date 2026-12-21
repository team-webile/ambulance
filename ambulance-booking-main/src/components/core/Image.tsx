import React from 'react';
import {Image as Img} from 'react-native';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';

type ImageProps = {
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  alt?: string;
  source:
    | {
        uri: string;
      }
    | 'string';
} & ViewStyle;

const Image: React.FC<ImageProps> = ({resizeMode, source, alt, ...props}) => {
  return (
    <Img style={{...props}} resizeMode={resizeMode} source={source} alt={alt} />
  );
};
export default React.memo(Image);
