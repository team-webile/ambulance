import React from 'react';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import images from '~/assets/images';
import {colors} from '~/themes';
import Text from '~/components/core/Text';
import Box from '~/components/core/Box';
import Button from '~/components/core/Button';
import {
  deviceWidth,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import {ImageBackground} from 'react-native';
import {DRAWER, HOME} from '~/utils/enums/routeName';

const PaymentSuccess = ({navigation, route}) => {
  const payment = route?.params?.message;
  const onPress = () => navigation.navigate(DRAWER);
  return (
    <ScreenWrapper width={deviceWidth} paddingHorizontal={0} paddingTop={0}>
      <ImageBackground
        source={images.Payment}
        style={{width: deviceWidth, height: '100%'}}>
        <Box
          paddingHorizontal={moderateScale(16)}
          marginBottom={moderateScale(25)}
          flex={1}
          justifyContent="flex-end">
          <Text align="left" type="S36" color={colors.white}>
            {payment}
            {'\n'}Successful
          </Text>
          <Text type="M16" color={colors.white} marginTop={moderateScale(15)}>
            Transaction id : 265665SDD555
          </Text>
          <Button
            width="100%"
            marginTop={moderateScale(20)}
            text="Back to Home"
            onPress={onPress}
          />
        </Box>
      </ImageBackground>
    </ScreenWrapper>
  );
};

export default PaymentSuccess;
