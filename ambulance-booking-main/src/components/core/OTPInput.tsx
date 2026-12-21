// components/OTPInput.tsx

import React, {useState, useRef} from 'react';
import {TextInput, StyleSheet, View} from 'react-native';
import HStack from './HStack';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {colors} from '~/themes';

interface OTPInputProps {
  value: string;
  onChangeText: (text: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({value, onChangeText}) => {
  const inputRefs = Array.from({length: 4}, () => useRef<TextInput>(null));
  const [focusedInput, setFocusedInput] = useState<number | null>(null);

  const handleTextChange = (text: string, index: number) => {
    let otpArray = value.split('');

    if (text !== '' && index < inputRefs.length - 1) {
      inputRefs[index + 1].current?.focus();
    }

    otpArray[index] = text;
    onChangeText(otpArray.join(''));
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };
  return (
    <HStack justifyContent="space-evenly" gap={moderateScale(10)}>
      {Array.from({length: 4}, (_, index) => (
        <View key={index}>
          <TextInput
            ref={inputRefs[index]}
            style={[
              styles.input,
              {
                backgroundColor: value.charAt(index)
                  ? colors.primary
                  : colors.white,
                borderWidth: focusedInput === index ? 2 : 1,
                borderColor:
                  focusedInput === index ? colors.primary : colors.border,
              },
            ]}
            value={value.charAt(index)}
            onChangeText={text => handleTextChange(text, index)}
            onKeyPress={e => handleKeyPress(e, index)}
            onFocus={() => setFocusedInput(index)}
            onBlur={() => setFocusedInput(null)}
            keyboardType="numeric"
            maxLength={1}
          />
          {/* {focusedInput === index ? (
            <Box
              width={moderateScale(38)}
              height={2}
              backgroundColor={colors.primary}
              alignSelf="center"
            />
          ) : null} */}
        </View>
      ))}
    </HStack>
  );
};

const styles = StyleSheet.create({
  input: {
    width: moderateScale(54),
    height: moderateScale(54),
    borderRadius: 8,
    borderWidth: 1,

    textAlign: 'center',
    fontSize: moderateScale(16),
    fontWeight: '400',
    color: colors.white,
    // backgroundColor: colors.white,
  },
});

export default OTPInput;
