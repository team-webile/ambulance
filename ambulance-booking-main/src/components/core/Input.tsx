import React, {useState} from 'react';
import {
  TextInput as RNTextInput,
  View,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import {EyeClose, EyeOpen} from '~/assets/svgs';
import isIOS, {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {colors} from '~/themes';
import {Box, Text} from './';

interface ReusableTextInputProps extends TextInputProps {
  height?: number;
  borderRadius?: number;
  leftIcon?: string;
  rightIcon?: string;
  color?: string;
  refName?: any;
  error?: boolean;
  password?: boolean;
  noLabel?: boolean;
  autoCapitalize?: string;
  bg?: string;
}

const Input: React.FC<ReusableTextInputProps> = ({
  height = 56,
  borderRadius = 8,
  leftIcon,
  rightIcon,
  style,
  refName,
  error,
  password,
  color,
  autoCapitalize = 'none',
  noLabel,
  bg,
  ...rest
}) => {
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[
        styles.container,
        style,
        {
          height: moderateScale(height),
          position: 'relative',
          gap: moderateScale(8),
          borderRadius,
          borderColor: error ? colors.red : colors.border,
          borderWidth: error ? 1.5 : 1,
          backgroundColor: bg ? bg : colors.white,
        },
      ]}>
      {focused && !noLabel && (
        <Box
          position="absolute"
          top={isIOS ? -10 : -12}
          left={10}
          backgroundColor="white"
          paddingHorizontal={4}>
          <Text type="R12" color={colors.darkGray}>
            {rest.placeholder}
          </Text>
        </Box>
      )}
      {leftIcon && leftIcon}
      <RNTextInput
        ref={refName}
        secureTextEntry={showPass}
        onFocus={() => setFocused(true)}
        style={[
          styles.input,
          {
            color: error ? colors.red : colors.darkBlue,
          },
        ]}
        placeholderTextColor={color ? color : colors.placeholder} // Change this as needed
        autoCapitalize={autoCapitalize}
        {...rest}
      />
      {password && (
        <TouchableOpacity onPress={() => setShowPass(prev => !prev)}>
          {showPass ? <EyeClose /> : <EyeOpen />}
        </TouchableOpacity>
      )}
      {!password && rightIcon && rightIcon}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(14),
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: moderateScale(14),
    fontFamily: 'Poppins',
  },
});

export default Input;
