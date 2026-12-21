import React from 'react';
import {View} from 'react-native';
import {styles} from '~/themes';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';

type CenterProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewStyle &
  LayoutStyle;

const Center: React.FC<CenterProps> = ({style, children, ...props}) => {
  const CenterStyles = {
    ...style,
    ...props,
  };
  return <View style={[styles.itemsCenter, CenterStyles]}>{children}</View>;
};

export default React.memo(Center);
