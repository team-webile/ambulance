//Library Imports
import React, {ReactNode} from 'react';
import {ActivityIndicator, StyleSheet, TouchableOpacity} from 'react-native';

//Local Imports

import Text from './Text';
import {ViewTypes} from '~/types/stylesheetTypes';
import {moderateScale} from '~/utils/helpers';
import {colors} from '~/constants';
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
        <ActivityIndicator color={colors.white} />
      ) : (
        <>
          {frontIcon}
          <Text type={type} style={style} color={color ? color : colors.text}>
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
    height: moderateScale(58),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
    borderWidth: 2,
  },
});
