import React from 'react';
import images from '~/assets/images';
import {Box, Image, Text, Button} from '~/components/core';
import {colors} from '~/themes';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';

const Subscription = ({navigation}) => {
  return (
    <Box>
      <Image source={images.Subs} width={'100%'} height={moderateScale(549)} />
      <Box
        marginTop={moderateScale(10)}
        borderTopRightRadius={10}
        borderTopLeftRadius={10}
        backgroundColor={colors.white}
        gap={moderateScale(16)}
        padding={moderateScale(20)}>
        <Image
          source={images.Plans}
          width={'100%'}
          resizeMode="contain"
          height={moderateScale(112)}
        />
        <Button onPress={navigation.goBack} text="TRY 30 DAYS AND SUBSCRIBE" />
        <Text type="R14" color={colors.darkGray} align="center">
          *$XX.XX billed annually. Cancel anytime.
        </Text>
      </Box>
    </Box>
  );
};

export default Subscription;
