import React from 'react';
import {View} from 'react-native';
import {styles} from '~/themes';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
type HStackProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewStyle &
  LayoutStyle;

const HStack: React.FC<HStackProps> = ({style, children, ...props}) => {
  const HStackStyles = {
    ...style,
    ...props,
  };
  return <View style={[styles.rowCenter, HStackStyles]}>{children}</View>;
};
export default React.memo(HStack);
