import React from 'react';
import {Controller} from 'react-hook-form';
import Input from '../core/Input';
import {
  formatCardExpiryDate,
  formatCardNumber,
} from '~/utils/helpers/cardInfoFormatter';
import Text from '../core/Text';
import Box from '../core/Box';
import {colors} from '~/themes';
import {capitalizeText} from '~/utils/helpers/capitalizeText';

const ControlledInput = ({
  control,
  refName,
  onSubmitEditing,
  name,
  placeholder,
  returnKeyType = 'done',
  cardNumberInput,
  cardExpiryInput,
  error,
  password,
  color,
  capText,
  ...props
}) => {
  return (
    <Box>
      <Controller
        control={control}
        rules={{
          required: true,
        }}
        render={({field: {onChange, onBlur, value}}) => (
          <Input
            refName={refName}
            onSubmitEditing={onSubmitEditing}
            placeholder={placeholder}
            onBlur={onBlur}
            returnKeyType={returnKeyType}
            color={color}
            onChangeText={text => {
              if (cardNumberInput) {
                onChange(formatCardNumber(text));
              } else if (cardExpiryInput) {
                onChange(formatCardExpiryDate(text));
              } else {
                if (capText) {
                  onChange(capitalizeText(text));
                } else {
                  onChange(text);
                }
              }
            }}
            value={value}
            error={error?.message}
            password={password}
            {...props}
          />
        )}
        name={name}
      />
      {error?.message && (
        <Text type="M12" color={colors.red}>
          {error?.message}
        </Text>
      )}
    </Box>
  );
};

export default ControlledInput;
