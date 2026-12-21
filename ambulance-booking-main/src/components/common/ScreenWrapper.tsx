import React, {ReactNode} from 'react';
import VStack from '../core/VStack';
import {colors} from '~/themes';
import isIOS, {
  moderateScale,
  statusbarHeight,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
import HStack from '../core/HStack';
import Text from '../core/Text';
import Box from '../core/Box';

import Stack from '../core/Stack';
import {useNavigation} from '@react-navigation/native';
import {TouchableOpacity} from 'react-native';
import {Back} from '~/assets/svgs';
type ScreenWrapperProps = {
  children: ReactNode;
  paddingHorizontal?: number;
  paddingTop?: number;
  title?: string;
  rightIconOne?: Boolean;
  rightIconTwo?: Boolean;
  noBack?: Boolean;
  home?: Boolean;
  TitleComp?: ReactNode;
  leftIcon?: ReactNode;
  onPressBack?: () => void;
} & ViewStyle;

const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  paddingHorizontal = moderateScale(16),
  title,
  noBack,
  paddingTop,
  TitleComp,
  leftIcon,
  onPressBack,
  rightIconOne,
  rightIconTwo,
  rightComp,
  backgroundColor,
  ...styleProps
}) => {
  const navigation = useNavigation();
  return (
    <VStack
      {...(styleProps as object)}
      flex={1}
      backgroundColor={backgroundColor || colors.backgroundColor}
      paddingTop={paddingTop ?? statusbarHeight}>
      {title && (
        <HStack
          justifyContent="space-between"
          alignItems="center"
          width={'100%'}
          backgroundColor={backgroundColor || colors.backgroundColor}
          paddingHorizontal={moderateScale(15)}
          paddingBottom={moderateScale(isIOS ? 14 : 16)}>
          <Box width={moderateScale(63)} alignItems="flex-start">
            {noBack ? (
              leftIcon ? (
                leftIcon
              ) : null
            ) : (
              <TouchableOpacity
                hitSlop={10}
                onPress={onPressBack ? onPressBack : () => navigation.goBack()}>
                <Back />
              </TouchableOpacity>
            )}
          </Box>
          <Box
            flex={1}
            paddingRight={moderateScale(4)}
            alignItems="center"
            justifyContent="center">
            <Text type="S18" align="center" numberOfLines={1}>
              {title}
            </Text>
          </Box>
          <Box
            height={'100%'}
            flexDirection="row"
            justifyContent="flex-end"
            alignItems="center"
            width={moderateScale(63)}
            gap={20}>
            {/* {rightIconTwo && (
              <TouchableOpacity>
                <HeaderSearch />
              </TouchableOpacity>
            )}

            {rightIconOne && (
              <TouchableOpacity>
                <Notification />
              </TouchableOpacity>
            )} */}
            {rightComp && rightComp}
          </Box>
        </HStack>
      )}

      <Stack
        paddingHorizontal={paddingHorizontal}
        flex={1}
        backgroundColor={backgroundColor || colors.backgroundColor}>
        {children}
      </Stack>
    </VStack>
  );
};

export default React.memo(ScreenWrapper);
