import React from 'react';
import {Controller} from 'react-hook-form';
import {Box, Text} from '../ui';
import Input from '../ui/Input';

import {ReturnKeyTypeOptions} from 'react-native';
import {ViewTypes} from '~/types/stylesheetTypes';
import {capitalizeText, moderateScale} from '~/utils/helpers';
import {colors} from '~/constants';
type ControlledInputProps = {
  control: any;
  refName?: any;
  onSubmitEditing: () => void;
  name: string;
  placeholder: string;
  returnKeyType: ReturnKeyTypeOptions | 'done';
  cardNumberInput: boolean;
  cardExpiryInput: boolean;
  error?:
    | {
        message: string;
      }
    | undefined;
  password: boolean;
  color: string;
  capText: boolean;
  leftIcon?: React.ReactNode;
} & ViewTypes;
const ControlledInput = ({
  control,
  refName,
  onSubmitEditing,
  name,
  placeholder,
  returnKeyType,
  cardNumberInput,
  cardExpiryInput,
  error,
  password,
  color,
  capText,
  leftIcon,
  ...props
}: ControlledInputProps) => {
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
                // onChange(formatCardNumber(text));
              } else if (cardExpiryInput) {
                // onChange(formatCardExpiryDate(text));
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
        <Text marginTop={moderateScale(4)} type="M12" color={colors.red}>
          {error?.message}
        </Text>
      )}
    </Box>
  );
};

export default ControlledInput;
