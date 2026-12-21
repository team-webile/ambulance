import React from 'react';
import {View} from 'react-native';
import {styles} from '~/themes';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';

type StackProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewStyle &
  LayoutStyle;

const Stack: React.FC<StackProps> = ({style, children, ...props}) => {
  const StackStyles = {
    ...style,
    ...props,
  };
  return (
    <View style={[styles.flexColumn, styles.fullWidth, StackStyles]}>
      {children}
    </View>
  );
};
export default React.memo(Stack);
