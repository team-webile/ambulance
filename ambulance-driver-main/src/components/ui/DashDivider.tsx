import React from 'react';
import Text from './Text';

import {TextProps} from 'react-native';
import {colors} from '~/constants';
type DashDivider = {
  color?: string;
} & TextProps;
const DashDivider = ({color, ...props}: DashDivider) => {
  return (
    <Text
      type="R14"
      ellipsizeMode="clip"
      color={color ?? colors.gray}
      numberOfLines={1}
      {...props}>
      -----------------------------------------------------------------------------
    </Text>
  );
};

export default DashDivider;
