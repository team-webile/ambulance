import React from 'react';
import {ImageBackground} from 'react-native';
import images from '~/assets/images';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, Button, Text} from '~/components/core';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import {colors} from '~/themes';
import {
  deviceWidth,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import {MAIN_STACK} from '~/utils/enums/routeName';

const SignUpSuccess = ({navigation}) => {
  const {setLoggedIn} = useAuthStore();
  return (
    <ScreenWrapper paddingHorizontal={0} paddingTop={0}>
      <ImageBackground
        source={images.Slide1}
        style={{width: deviceWidth, height: '100%'}}>
        <Box
          paddingHorizontal={moderateScale(16)}
          flex={1}
          justifyContent="flex-end">
          <Text type="S36" color={colors.white} align="center">
            Registration{'\n'}Success
          </Text>
          <Box height={moderateScale(20)} />
          <Button
            marginBottom={moderateScale(25)}
            text="Get Started"
            onPress={async () => {
              setLoggedIn(true);
              await navigation.reset({
                index: 1,
                routes: [{name: MAIN_STACK}],
              });
            }}
          />
        </Box>
      </ImageBackground>
    </ScreenWrapper>
  );
};

export default SignUpSuccess;
