import React from 'react';
import {View} from 'react-native';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';

type BoxProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewStyle &
  LayoutStyle;

const Box: React.FC<BoxProps> = ({style, children, ...props}) => {
  const boxStyles: ViewStyle = {
    ...style,
    ...props,
  };

  return <View style={[boxStyles]}>{children}</View>;
};

export default React.memo(Box);
