import React from 'react';
import Box from './Box';
import {colors} from '~/themes';
type DividerProps = {
  backgroundColor?: string;
  height?: number;
  opacity?: number;
  width?: number | string;
  zIndex?: number;
};
const Divider: React.FC<DividerProps> = ({
  backgroundColor,
  height,
  opacity,
  width,
  zIndex,
}) => {
  return (
    <Box
      width={width ?? '100%'}
      height={height ?? 1}
      backgroundColor={backgroundColor ?? colors.border}
      zIndex={zIndex}
    />
  );
};

export default Divider;
