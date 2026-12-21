import {ActivityIndicator} from 'react-native';
import React, {memo} from 'react';

import Box from './Box';
import {colors} from '~/constants';

type Loader = {
  backgroundColor?: string;
};
const Loader = ({backgroundColor}: Loader) => {
  return (
    <Box
      backgroundColor={backgroundColor || colors.white}
      flex={1}
      justifyContent="center"
      alignItems="center">
      <ActivityIndicator color={colors.primary} animating />
    </Box>
  );
};

export default memo(Loader);
