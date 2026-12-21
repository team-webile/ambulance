import React from 'react';
import {View} from 'react-native';
import {flex} from '~/constants';
import {LayoutTypes, ViewTypes} from '~/types/stylesheetTypes';

type CenterProps = {
  style?: object;
  children?: React.ReactNode;
} & ViewTypes &
  LayoutTypes;

const Center: React.FC<CenterProps> = ({style, children, ...props}) => {
  const CenterStyles = {
    ...style,
    ...props,
  };
  return (
    <View style={[flex.itemsCenter, CenterStyles as object]}>{children}</View>
  );
};

export default React.memo(Center);
