import React from 'react';
import {View} from 'react-native';
import {styles} from '~/themes';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';

type FlexCenterProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewStyle &
  LayoutStyle;

const FlexCenter: React.FC<FlexCenterProps> = ({style, children, ...props}) => {
  const FlexCenterStyles = {
    ...style,
    ...props,
  };
  return <View style={[styles.flexCenter, FlexCenterStyles]}>{children}</View>;
};

export default React.memo(FlexCenter);
