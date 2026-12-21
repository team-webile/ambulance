//Library Imports
import React, {ReactNode} from 'react';
import {ActivityIndicator, StyleSheet, TouchableOpacity} from 'react-native';

//Local Imports

import {colors} from '../../themes';

import Text from './Text';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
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
  borderColor?: string | null;
  isLoading?: boolean;
};
const OutlineButton: React.FC<ButtonProps> = ({
  text,
  type = 'B15',
  color,
  onPress,
  // containerStyle,
  style,
  icon = null,
  frontIcon = null,
  // backgroundColor = colors.primary,
  isLoading,
  borderColor,
  ...props
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        ...styles.btn,
        ...props,
        borderColor: borderColor ? borderColor : colors.primary,
      }}>
      {isLoading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          {frontIcon}
          <Text
            type={type}
            style={style}
            color={color ? color : colors.primary}>
            {text}
          </Text>
          {icon}
        </>
      )}
    </TouchableOpacity>
  );
};

export default OutlineButton;
const styles = StyleSheet.create({
  btn: {
    height: moderateScale(48),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
});
