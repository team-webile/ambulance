import React from 'react';
import Text from './Text';
import {colors} from '~/themes';

const DashDivider = ({color, ...props}) => {
  return (
    <Text
      {...props}
      type="R14"
      ellipsizeMode="clip"
      color={color ?? colors.darkGray}
      numberOfLines={1}>
      -----------------------------------------------------------------------------
    </Text>
  );
};

export default DashDivider;
