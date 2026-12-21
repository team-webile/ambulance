import React from 'react';
import images from '~/assets/images';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, Button, Image, OTPInput, Text} from '~/components/core';
import {colors} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';

const NumberVerification = ({navigation}) => {
  return (
    <ScreenWrapper>
      <Box marginTop={moderateScale(60)} alignSelf="center">
        <Image source={images.Logo} />
      </Box>
      <Box flex={1} marginTop={moderateScale(60)}>
        <Box
          borderRadius={10}
          style={commonStyle.shadowBox}
          paddingVertical={moderateScale(30)}
          gap={moderateScale(28)}
          backgroundColor={colors.white}>
          <OTPInput value="25" onChangeText={() => null} />
          <Text align="center" color={colors.darkGray}>
            Enter the 4- digit verification code that was{`\n`}sent to your
            phone number.{`\n`}The code is valid for 5 minutes s
          </Text>
        </Box>
      </Box>
      <Box marginBottom={moderateScale(25)}>
        <Button onPress={navigation.goBack} text="Go Back" />
      </Box>
    </ScreenWrapper>
  );
};

export default NumberVerification;
