import React from 'react';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import images from '~/assets/images';
import {colors} from '~/themes';
import Text from '~/components/core/Text';
import Box from '~/components/core/Box';
import HStack from '~/components/core/HStack';
import Button from '~/components/core/Button';
import {
  deviceHeight,
  deviceWidth,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import {ImageBackground} from 'react-native';

const SliderOne = ({onPress, activeDot}) => {
  return (
    <ScreenWrapper width={deviceWidth} paddingHorizontal={0} paddingTop={0}>
      <ImageBackground
        source={images.Slide1}
        style={{width: deviceWidth, height: '100%'}}>
        <Box
          paddingHorizontal={moderateScale(16)}
          marginBottom={moderateScale(25)}
          flex={1}
          justifyContent="flex-end">
          <Text align="left" type="S36" color={colors.white}>
            Order an{'\n'}Ambulance
          </Text>
          <Text type="M16" color={colors.white} marginTop={moderateScale(15)}>
            Order an Ambulance to your location via WhatsApp or Phone Call. Our
            Dispatcher will send an ambulance to you.
          </Text>
          <HStack
            justifyContent="flex-start"
            marginTop={moderateScale(20)}
            gap={12}>
            {[...Array(3)].map((_, index) => (
              <Box
                key={index}
                width={
                  index === activeDot ? moderateScale(24) : moderateScale(12)
                }
                height={moderateScale(12)}
                backgroundColor={colors.white}
                borderRadius={moderateScale(100)}
              />
            ))}
          </HStack>
          <Button
            width="100%"
            marginTop={moderateScale(20)}
            text="Next"
            onPress={onPress}
          />
        </Box>
      </ImageBackground>
    </ScreenWrapper>
  );
};

export default SliderOne;
