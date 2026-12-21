import React, {useState, useRef, useEffect} from 'react';
import {StyleSheet} from 'react-native';
import PI from 'react-native-phone-number-input';
import Stack from './Stack';
import {colors} from '~/themes';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {NumberInputDown} from '~/assets/svgs';

const PhoneInput = ({
  defaultValue,
  defaultCode,
  onChangeText,
  onChangeFormattedText,
  onSubmitEditing,
  onChangeCountry,
  autoFocus = true,
}) => {
  const [value, setValue] = useState('');
  const phoneInput = useRef(null);
  const [valid, setValid] = useState(null);
  useEffect(() => {
    phoneInput.current?.setState(defaultValue);
  }, [defaultValue]);

  return (
    <Stack>
      <PI
        ref={phoneInput}
        defaultCode={defaultCode}
        layout="first"
        renderDropdownImage={<NumberInputDown />}
        returnKeyType="done"
        placeholder=""
        onChangeText={text => {
          const checkValid = phoneInput.current?.isValidNumber(value);
          setValid(checkValid ? checkValid : false);
          setValue(text);
          onChangeText(text);
        }}
        onChangeCountry={onChangeCountry}
        onChangeFormattedText={onChangeFormattedText}
        containerStyle={[
          styles.containerStyle,
          {
            borderColor: valid === false ? colors.red : colors.border,
            borderWidth: valid === false ? 1.5 : 1,
          },
        ]}
        textContainerStyle={styles.textContainerStyle}
        textInputStyle={styles.textInputStyle}
        codeTextStyle={styles.codeTextStyle}
        onSubmitEditing={onSubmitEditing}
        autoFocus={autoFocus}
      />
      {/* {valid === false && <Text color={colors.red}>Wrong Number</Text>} */}
    </Stack>
  );
};

export default PhoneInput;

const styles = StyleSheet.create({
  containerStyle: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 8,
    height: 56,
  },
  textContainerStyle: {
    backgroundColor: colors.white,
    borderRadius: 8,
    alignItems: 'center',
  },

  textInputStyle: {
    color: colors.darkBlue,
    fontSize: moderateScale(16),
    fontFamily: 'Inter-Regular',
    fontWeight: 'normal',
    height: 56,
  },
  codeTextStyle: {
    fontWeight: '400',
    fontSize: moderateScale(16),
    fontFamily: 'Inter-Regular',
    color: colors.darkBlue,
    lineHeight: 20,
  },
});
