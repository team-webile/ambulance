import React, {ReactNode} from 'react';

import AppHeader from './AppHeader';
import {StatusBar} from 'react-native';

import {Box} from '../ui';
import {ViewTypes} from '~/types/stylesheetTypes';
import {moderateScale} from '~/utils/helpers';
import {statusbarHeight} from '~/utils/helpers/pixelDimension';
import {colors} from '~/constants';

type ScreenWrapperProps = {
  children: ReactNode;
  paddingHorizontal?: number;
  paddingTop?: number;
  title?: string;
  backgroundColor?: string;
  rightIconOne?: Boolean;
  rightIconTwo?: Boolean;
  noBack?: Boolean;
  home?: Boolean;
  onlyBack?: Boolean;
  TitleComp?: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  leftImage?: ReactNode;
  bg?: number;
  onPressBack?: () => void;
} & ViewTypes;

const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  paddingHorizontal = moderateScale(24),
  title,
  paddingTop,
  leftIcon,
  onlyBack,
  onPressBack,
  noBack,
  rightIcon,
  ...styleProps
}) => {
  return (
    <Box
      {...(styleProps as object)}
      flex={1}
      backgroundColor={colors.white}
      paddingTop={paddingTop ?? statusbarHeight}>
      <StatusBar backgroundColor={'white'} barStyle={'light-content'} />
      {(title || onlyBack) && (
        <AppHeader
          onPressBack={onPressBack}
          title={title}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          onlyBack={onlyBack}
          noBack={noBack}
        />
      )}
      <Box
        paddingTop={moderateScale(12)}
        paddingHorizontal={paddingHorizontal}
        backgroundColor={colors.white}
        flex={1}>
        {children}
      </Box>
    </Box>
  );
};

export default React.memo(ScreenWrapper);
