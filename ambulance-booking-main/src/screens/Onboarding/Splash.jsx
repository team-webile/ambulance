import {ImageBackground, StatusBar} from 'react-native';
import React from 'react';
import images from '~/assets/images';
import {colors, styles} from '~/themes';
import Box from '~/components/core/Box';
import Button from '~/components/core/Button';
import {moderateScale} from '~/common/constants';
import {ONBOARDING} from '~/common/routeName';

const Splash = ({navigation}) => {
  const handlePress = () => {
    navigation.navigate(ONBOARDING);
  };
  return (
    <ImageBackground source={images.Splash} style={{...styles.flex}}>
      <StatusBar translucent backgroundColor={colors.splash} />
      <Box
        justifyContent="flex-end"
        flex={1}
        marginBottom={moderateScale(85)}
        marginHorizontal={moderateScale(25)}>
        <Button text="Let’s Go" onPress={handlePress} />
      </Box>
    </ImageBackground>
  );
};

export default Splash;
