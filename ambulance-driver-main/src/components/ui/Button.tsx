//Library Imports
import React, {ReactNode} from 'react';
import {ActivityIndicator, StyleSheet} from 'react-native';

//Local Imports

import Text from './Text';

import {Box, HStack, Pressable} from './';
import {ViewTypes} from '~/types/stylesheetTypes';
import {colors} from '~/constants';
import {moderateScale} from '~/utils/helpers';

type ButtonProps = {
  text: string;
  type?: string;
  color?: string;
  backgroundColor?: string;
  onPress?: () => void;
  containerStyle?: object;
  style?: ViewTypes;
  icon?: ReactNode | null;
  frontIcon?: ReactNode | null;
  bgColor?: string | null;
  isLoading?: boolean;
};
const Button: React.FC<ButtonProps> = ({
  text = 'Continue',
  type = 'B16',
  color,
  onPress,
  // containerStyle,
  style,
  icon = null,
  frontIcon = null,
  // backgroundColor = colors.primary,
  isLoading,
  ...props
}) => {
  return (
    <Pressable
      disabled={isLoading}
      // onOpacity
      onPress={onPress}
      style={{
        ...styles.container,
        ...props,
        ...styles.btn,
        backgroundColor: colors.primary,
      }}>
      <Box>
        {isLoading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <HStack>
            {frontIcon}
            <Text
              type={type}
              style={style}
              color={color ? color : colors.white}>
              {text}
            </Text>
            {icon}
          </HStack>
        )}
      </Box>
    </Pressable>
  );
};

export default Button;
const styles = StyleSheet.create({
  container: {
    borderRadius: 100,
  },
  btn: {
    height: moderateScale(58),
    justifyContent: 'center',
    alignItems: 'center',
  },
});
