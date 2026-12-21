import {StyleProp, StyleSheet, View} from 'react-native';
import React from 'react';
import {LayoutTypes, ViewTypes} from '~/types/stylesheetTypes';
import {flex} from '~/constants';

type HStackProps = {
  style?: object;
  children?: React.ReactNode;
  [key: string]: any; // Allow any additional props
} & ViewTypes &
  LayoutTypes;
const HStack: React.FC<HStackProps> = ({style, children, ...props}) => {
  const HStackStyles: StyleProp<ViewTypes | LayoutTypes> = StyleSheet.flatten([
    style,
    props,
  ]);

  return (
    <View style={[flex.rowStart, HStackStyles as object]}>{children}</View>
  );
};

export default React.memo(HStack);
