import React, {useCallback, useEffect, useRef, useState} from 'react';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {usePostMethod} from '~/services/api-hooks/usePostMethod';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import endpoints from '~/utils/enums/endpoints';
import Toast from 'react-native-toast-message';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import z from 'zod';
import {Box, HStack, Stack, Text, Input, Button} from '~/components/core';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {ArrowDown} from '~/assets/svgs';
import ControlledInput from '~/components/common/ContorlInput';
import CountryPicker from '~/components/core/CountryPicker';
import {Keyboard, Pressable} from 'react-native';
import storage from '~/store/LocalStorage/storage';

const EditProfile = () => {
  const {setLoggedIn, setUser, user} = useAuthStore();
  const [isVisible, setIsVisible] = useState(false);
  const [phone, setPhone] = useState({
    phone: user?.contact_number,
    phone_code: '+1868',
    countryCode: 'TT',
    flag: '🇹🇹',
  });

  const inputRefs = reg.map(() => useRef(null)); // Create an array of refs

  const focusNextInput = useCallback(index => {
    // Focus the next input when called
    if (inputRefs[index + 1]?.current) {
      inputRefs[index + 1].current.focus();
    }
  }, []);

  const {isPending, mutate} = usePostMethod({
    endpoint: endpoints.updateProfile,
    config: {
      onSuccess: async data => {
        setUser(data?.data);
        storage.setData('user', data?.data);
        Toast.show({
          type: 'success',
          text1: 'Success!',
          text2: data?.message,
        });
      },
      onError: err => {
        const error = err.response?.data?.all_message;
        Toast.show({
          type: 'error',
          text1: 'Error!',
          text2:
            err?.response?.data?.message ||
            'Something went wrong, please try again later',
        });
      },
    },
  });
  const {
    control,
    handleSubmit,
    // getValues,
    setValue,
    formState: {errors},
  } = useForm({
    defaultValues: {
      first_name: user?.first_name,
      last_name: user?.last_name,
      display_name: user?.display_name,
      email: user?.email,
      contact_number: user?.contact_number,
    },
    resolver: zodResolver(schema),
  });
  const onSubmit = useCallback(
    async data => {
      mutate({id: user?.id, ...data});
    },
    [mutate, user?.id],
  );

  const showModal = () => setIsVisible(true);
  const closeModal = () => setIsVisible(false);
  const handleSelect = item => {
    setPhone({
      phone: '',
      phone_code: item.dial_code,
      countryCode: item.code,
      flag: item.flag,
    });
  };

  const onChange = text => {
    if (!text.startsWith(phone.phone_code)) {
      setPhone(prev => ({...prev, phone: phone.phone_code}));
      setValue('contact_number', phone.phone_code);
      return;
    } else {
      setPhone(prev => ({...prev, phone: text}));
      setValue('contact_number', text);
    }
  };
  return (
    <>
      <ScreenWrapper paddingHorizontal={0} flex={1} title="Edit Profile">
        <Stack
          width={'90%'}
          alignSelf="center"
          borderRadius={10}
          paddingHorizontal={moderateScale(16)}
          paddingVertical={moderateScale(20)}
          gap={moderateScale(20)}
          backgroundColor="white"
          marginTop={moderateScale(25)}>
          {reg.map((item, index) => (
            <Box key={index}>
              {item.name === 'contact_number' ? (
                <Input
                  onChangeText={onChange}
                  value={phone.phone}
                  keyboardType="numeric"
                  returnKeyType="done"
                  onFocus={() => {
                    if (!phone.phone?.startsWith(phone?.phone_code)) {
                      setPhone(prev => ({...prev, phone: phone.phone_code}));
                      setValue('contact_number', phone.phone_code);
                    }
                  }}
                  onSubmitEditing={() => {
                    Keyboard.dismiss();
                  }}
                  leftIcon={
                    <Pressable onPress={showModal}>
                      <HStack
                        justifyContent="flex-start"
                        gap={moderateScale(8)}
                        marginRight={moderateScale(8)}>
                        <Text type="B28">{phone.flag}</Text>
                        <ArrowDown />
                      </HStack>
                    </Pressable>
                  }
                  placeholder={`${phone.phone_code} 976-3321`}
                />
              ) : (
                <ControlledInput
                  key={index}
                  control={control}
                  name={item.name}
                  placeholder={item.placeholder}
                  error={errors[item.name]}
                  rightIcon={item.rightIcon}
                  keyboardType={item.keyboardType}
                  refName={inputRefs[index]}
                  onSubmitEditing={() => focusNextInput(index)}
                  capText={item?.capText}
                />
              )}
            </Box>
          ))}
        </Stack>
        <Box height={moderateScale(30)} />
        <Box paddingHorizontal={moderateScale(25)}>
          <Button
            text="Update"
            onPress={handleSubmit(onSubmit)}
            isLoading={isPending}
          />
        </Box>
        <Box height={moderateScale(4)} />
      </ScreenWrapper>
      <CountryPicker
        closeModal={closeModal}
        isVisible={isVisible}
        onSelect={handleSelect}
      />
    </>
  );
};

export default EditProfile;

const reg = [
  {
    name: 'first_name',
    placeholder: 'First name',
    keyboardType: 'default',
    capText: true,
  },
  {
    name: 'last_name',
    placeholder: 'Last name',
    keyboardType: 'default',
    capText: true,
  },
  {
    name: 'display_name',
    placeholder: 'Display Name',
  },
  {
    name: 'email',
    placeholder: 'Email Address',
    keyboardType: 'email-address',
  },
  {
    name: 'contact_number',
    placeholder: 'Contact Number',
    rightIcon: <ArrowDown />,
  },
];
const schema = z.object({
  first_name: z
    .string({
      required_error: 'First Name is required',
      invalid_type_error: 'Name must be a string',
    })
    .min(2, {message: 'Must be 2 or more characters long'})
    .max(50),
  last_name: z
    .string({
      required_error: 'Last Name is required',
      invalid_type_error: 'Name must be a string',
    })
    .min(2, {message: 'Must be 2 or more characters long'})
    .max(50),
  display_name: z
    .string({
      required_error: 'Last Name is required',
      invalid_type_error: 'Name must be a string',
    })
    .min(2, {message: 'Must be 2 or more characters long'})
    .max(50),
  email: z
    .string({
      required_error: 'Email is required',
      invalid_type_error: 'Name must be a string',
    })
    .email({message: 'Invalid email address'}),

  contact_number: z
    .string
    // {
    // required_error: 'Password is required',
    // invalid_type_error: 'Invalid Password',
    // }
    ()
    .nullable(),
  // .min(6, {message: 'Password Must be at least 6 character long'}),
});
