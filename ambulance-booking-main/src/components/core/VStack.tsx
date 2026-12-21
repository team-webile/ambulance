import React from 'react';
import {View} from 'react-native';
import {styles} from '~/themes';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';

type VStackProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewStyle &
  LayoutStyle;

const VStack: React.FC<VStackProps> = ({style, children, ...props}) => {
  const VStackStyles = {
    ...style,
    ...props,
  };
  return <View style={[styles.flex, VStackStyles as object]}>{children}</View>;
};

export default React.memo(VStack);
