import {StyleProp, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {LayoutTypes, ViewTypes} from '~/types/stylesheetTypes';

type BoxProps = {
  style?: object;
  children?: React.ReactNode;
  [key: string]: any; // Allow any additional props
} & ViewTypes &
  LayoutTypes;
const Box: React.FC<BoxProps> = ({style, children, ...props}) => {
  const boxStyles: StyleProp<ViewTypes | LayoutTypes> = StyleSheet.flatten([
    style,
    props,
  ]);

  return <View style={boxStyles as object}>{children}</View>;
};

export default React.memo(Box);
