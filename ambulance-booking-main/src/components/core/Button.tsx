//Library Imports
import React, {ReactNode} from 'react';
import {ActivityIndicator, StyleSheet} from 'react-native';

//Local Imports

import {colors} from '../../themes';

import Text from './Text';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
import {Box, HStack, Pressable} from './';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
type ButtonProps = {
  text: string;
  type?: string;
  color?: string;
  backgroundColor?: string;
  onPress?: () => void;
  containerStyle?: object;
  style?: ViewStyle;
  icon?: ReactNode | null;
  frontIcon?: ReactNode | null;
  bgColor?: string | null;
  isLoading?: boolean;
};
const Button: React.FC<ButtonProps> = ({
  text,
  type = 'B15',
  color,
  onPress,
  // containerStyle,
  style,
  icon = null,
  frontIcon = null,
  backgroundColor = colors.primary,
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
        backgroundColor,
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
    borderRadius: 8,
  },
  btn: {
    height: moderateScale(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
});
