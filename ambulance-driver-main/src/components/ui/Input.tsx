/* eslint-disable react-native/no-inline-styles */
import React, {useState} from 'react';
import {
  TextInput as RNTextInput,
  View,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
// import {EyeClose, EyeOpen} from '~/assets/svgs';
// import {Box, Text} from './';

import {EyeClose, EyeOpen} from '~/assets/svgs';
import {Box, Text} from './';

import {moderateScale} from '~/utils/helpers';
import {colors} from '~/constants';

interface ReusableTextInputProps extends TextInputProps {
  height?: number;
  borderRadius?: number;
  leftIcon?: string;
  rightIcon?: boolean;
  color?: string;
  refName?: any;
  viewRef?: any;
  error?: boolean;
  password?: boolean;
  noLabel?: boolean;
  autoCapitalize?: string;
  bg?: string;
  paddingVertical?: number;
  borderColor?: string;
  onClear?: () => void;
}

const Input: React.FC<ReusableTextInputProps> = ({
  height = moderateScale(56),
  borderRadius = 4,
  leftIcon,
  rightIcon,
  onClear,
  style,
  refName,
  error,
  password,
  color,
  autoCapitalize = 'none',
  noLabel,
  bg,
  paddingVertical,
  borderColor,
  viewRef,
  ...rest
}) => {
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleClearInput = () => {
    if (onClear) onClear();
  };

  return (
    <View>
      {!noLabel && (
        <Box marginBottom={moderateScale(8)}>
          <Text type="S18" color={colors.text}>
            {rest.label}
          </Text>
        </Box>
      )}
      <View
        ref={viewRef}
        style={[
          styles.container,
          style,
          {
            height: height,
            position: 'relative',
            gap: moderateScale(8),
            borderRadius,
            backgroundColor: bg || colors.grey50,
            // paddingVertical: moderateScale(paddingVertical || isIOS ? 16 : 6),
            borderColor: error
              ? colors.red
              : borderColor
              ? borderColor
              : colors.grey50,
            borderWidth: error ? 1.5 : 1,
          },
        ]}>
        {leftIcon && leftIcon}
        <RNTextInput
          ref={refName}
          secureTextEntry={showPass}
          onFocus={() => setFocused(true)}
          style={[
            styles.input,
            {height: height, color: error ? colors.red : colors.text},
          ]}
          placeholderTextColor={color ? color : colors.grey500} // Change this as needed
          autoCapitalize={autoCapitalize}
          {...rest}
        />
        {password && (
          <TouchableOpacity onPress={() => setShowPass(prev => !prev)}>
            <Box justifyContent="center" alignItems="center" height={26}>
              {showPass ? <EyeClose /> : <EyeOpen />}
            </Box>
          </TouchableOpacity>
        )}
        {rightIcon && rightIcon}
        {!password}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
  },
  input: {
    flex: 1,
    fontSize: moderateScale(18),
    fontWeight: '600',
    fontFamily: 'Urbanist-SemiBold',
  },
});

export default Input;
