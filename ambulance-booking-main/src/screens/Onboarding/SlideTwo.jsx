import React from 'react';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import images from '~/assets/images';
import {
  deviceHeight,
  deviceWidth,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import {colors} from '~/themes';
import Text from '~/components/core/Text';
import Box from '~/components/core/Box';
import HStack from '~/components/core/HStack';
import Button from '~/components/core/Button';
import {ImageBackground} from 'react-native';

const SliderTwo = ({onPress, activeDot}) => {
  return (
    <ScreenWrapper width={deviceWidth} paddingHorizontal={0} paddingTop={0}>
      <ImageBackground
        source={images.Slide2}
        style={{width: deviceWidth, height: '100%'}}>
        <Box
          paddingHorizontal={moderateScale(16)}
          marginBottom={moderateScale(25)}
          flex={1}
          justifyContent="flex-end">
          <Text align="left" type="S36" color={colors.white}>
            Book an{'\n'}Ambulance
          </Text>
          <Text type="M16" color={colors.white} marginTop={moderateScale(15)}>
            Book an ambulance for private events or for future hospital visits.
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
      {/* <Image
        source={images.Slide3}
        resizeMode="cover"
        width={'100%'}
        height={moderateScale(450)}
      />
      <FlexCenter
        paddingHorizontal={moderateScale(25)}
        borderTopRightRadius={moderateScale(30)}
        borderTopLeftRadius={moderateScale(30)}
        marginTop={moderateScale(-50)}
        backgroundColor={colors.white}>
        <Text align="center" type="B22">
          Browse and Book{'\n'}with Ease
        </Text>
        <Text
          align="center"
          color={colors.darkGray}
          type="M16"
          marginTop={moderateScale(15)}>
          Discover a wide range of events and secure your tickets in just a few
          taps.
        </Text>
        <HStack marginTop={moderateScale(32)} gap={12}>
          {[...Array(3)].map((_, index) => (
            <Box
              key={index}
              width={moderateScale(12)}
              height={moderateScale(12)}
              backgroundColor={
                index === activeDot ? colors.primary : colors.darkGray
              }
              borderRadius={moderateScale(100)}
            />
          ))}
        </HStack>
        <Button
          width="100%"
          marginTop={moderateScale(40)}
          text="Get Started"
          onPress={onPress}
        />
      </FlexCenter> */}
    </ScreenWrapper>
  );
};

export default SliderTwo;
