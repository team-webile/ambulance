import React from 'react';

import {useNavigation} from '@react-navigation/native';

import {Box, Pressable, Text} from '../ui';
import {moderateScale} from '~/utils/helpers';
import {Back} from '~/assets/svgs';

const AppHeader = ({
  title,
  leftIcon,
  onPressBack,
  noBack,
  rightIcon,
}: {
  title: string;
  noBack?: boolean;
  onlyBack?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onPressBack?: () => void;
}) => {
  const navigation = useNavigation();

  const handlePress = () => {
    onPressBack ? onPressBack() : navigation.goBack();
    // navigation.openDrawer();
    // navigation.navigate(DRAWER_STACK);
    // setTimeout(() => {
    //   navigation.dispatch(DrawerActions.openDrawer());
    // }, 0);
  };

  return (
    <>
      <Box paddingHorizontal={moderateScale(24)}>
        <Box
          justifyContent="space-between"
          flexDirection="row"
          alignItems="center">
          {leftIcon ? (
            leftIcon
          ) : noBack ? (
            <Box width={20} />
          ) : (
            <Pressable
              hitSlop={10}
              scale={5}
              marginRight={moderateScale(10)}
              onPress={handlePress}>
              <Back />
            </Pressable>
          )}
          {title ? (
            <Text align="center" type="B24">
              {title}
            </Text>
          ) : (
            <></>
          )}
          {rightIcon ? rightIcon : <Box width={20} />}
        </Box>
      </Box>
    </>
  );
};

export default AppHeader;
