import React from 'react';
import Box from '../core/Box';
import Image from '../core/Image';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import images from '~/assets/images';

const EmptyScreen = () => {
  return (
    <Box flex={1} justifyContent="center">
      <Image
        source={images.EmptyEvent}
        height={moderateScale(189)}
        width={'100%'}
      />
    </Box>
  );
};

export default EmptyScreen;
