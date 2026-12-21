import React, {useCallback, useRef} from 'react';
import images from '~/assets/images';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {
  Box,
  HStack,
  Image,
  Text,
  Input,
  Button,
  Pressable,
  ScrollView,
} from '~/components/core';
import {colors, styles} from '~/themes';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {SIGN_IN, SIGN_UP_SUCCESS} from '~/utils/enums/routeName';
import z from 'zod';
import ControlledInput from '~/components/common/ContorlInput';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import storage from '~/store/LocalStorage/storage';
import {usePostMethod} from '~/services/api-hooks/usePostMethod';
import Toast from 'react-native-toast-message';
import {KeyBoardAvoidWrapper} from '~/components/common/KeyBoardAvoidWrapper';
import endpoints from '~/utils/enums/endpoints';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
const SignUp = ({navigation}) => {
  const {setLoggedIn, setUser} = useAuthStore();
  const inputRefs = Array.from({length: 4}).map(() => useRef(null)); // Create an array of refs

  // const [countryInfo, setCountryInfo] = useState({});
  const focusNextInput = useCallback(index => {
    // Focus the next input when called
    if (inputRefs[index + 1]?.current) {
      inputRefs[index + 1].current.focus();
    }
  }, []);

  const {isPending, mutate} = usePostMethod({
    endpoint: endpoints.register,
    config: {
      onSuccess: async data => {
        console.log('data', data);
        if (data?.data?.api_token) {
          await storage.setData('token', data?.data?.api_token);
          await storage.setData('user', data?.data);
          navigation.navigate(SIGN_UP_SUCCESS);

          setUser(data?.data);
          Toast.show({
            type: 'success',
            text1: 'Success!',
            text2: data?.message,
          });
        }
      },
      onError: err => {
        const error = err.response?.data?.all_message;
        if (error) {
          Object.values(error).forEach((item, index) => {
            Toast.show({
              type: 'error',
              text1: 'Error!',
              text2: item[index],
            });
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error!',
            text2: 'Something went wrong, please try again later',
          });
        }
      },
    },
  });
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: {errors},
  } = useForm({
    // defaultValues: {
    //   first_name: '',
    //   last_name: '',
    //   email: '',
    //   password: '',
    //   password_confirmation: '',
    //   countryShortName: 'TT',
    //   country: 'Trinidad and Tobago',
    // },
    resolver: zodResolver(schema),
  });
  const onSubmit = useCallback(
    async data => {
      // const device_token = await storage.getData('fcm_token');

      mutate({...data});
    },
    [mutate],
  );

  return (
    <ScreenWrapper flex={1}>
      <KeyBoardAvoidWrapper contentContainerStyle={styles.flex}>
        <ScrollView flex={1} showsVerticalScrollIndicator={false}>
          <Box marginVertical={moderateScale(60)}>
            <Image
              source={images.kano}
              width={moderateScale(150)}
              height={moderateScale(90)}
              alignSelf="center"
            />
          </Box>
          <Box>
            <Box
              borderRadius={10}
              backgroundColor={colors.white}
              paddingVertical={moderateScale(20)}
              paddingHorizontal={moderateScale(12)}>
              <Text align="center" type="S14">
                Get started absolutely free.
              </Text>
              <Box height={moderateScale(16)} />
              <Pressable onPress={() => navigation.navigate(SIGN_IN)}>
                <Text align="center" type="S14">
                  Already have an account?{' '}
                  <Text color={colors.red}>Sign in</Text>
                </Text>
              </Pressable>
              <Box height={moderateScale(16)} />
              <Box gap={moderateScale(16)} flexGrow={1}>
                <HStack
                  alignItems="flex-start"
                  justifyContent="space-between"
                  flexWrap="wrap"
                  gap={moderateScale(16)}>
                  <Box flex={1}>
                    <ControlledInput
                      control={control}
                      name={'first_name'}
                      placeholder={'First Name'}
                      error={errors['first_name']}
                      keyboardType={'default'}
                      refName={inputRefs[0]}
                      onSubmitEditing={() => focusNextInput(0)}
                      capText={true}
                    />
                  </Box>
                  <Box flex={1}>
                    <ControlledInput
                      control={control}
                      name={'last_name'}
                      placeholder={'Last Name'}
                      error={errors['last_name']}
                      keyboardType={'default'}
                      refName={inputRefs[1]}
                      onSubmitEditing={() => focusNextInput(1)}
                      capText={true}
                    />
                  </Box>
                </HStack>
                <ControlledInput
                  control={control}
                  name={'email'}
                  placeholder={'Email Address'}
                  error={errors['email']}
                  keyboardType={'email-address'}
                  refName={inputRefs[2]}
                  onSubmitEditing={() => focusNextInput(2)}
                />
                <ControlledInput
                  control={control}
                  name={'password'}
                  placeholder={'Password'}
                  error={errors['password']}
                  password={true}
                  keyboardType={'default'}
                  refName={inputRefs[3]}
                  onSubmitEditing={() => focusNextInput(3)}
                />
              </Box>
            </Box>
            <Box height={moderateScale(30)} />
            <Button
              text="Create Account"
              onPress={handleSubmit(onSubmit)}
              isLoading={isPending}
            />
            <Box height={moderateScale(4)} />
            <Text color={colors.darkGray} type="R12" align="center">
              By signing up, I agree to{' '}
              <Text>Terms of Use and Privacy Policy.</Text>
            </Text>
            <Box height={moderateScale(80)} />
          </Box>
        </ScrollView>
      </KeyBoardAvoidWrapper>
    </ScreenWrapper>
  );
};

export default SignUp;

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
  email: z
    .string({
      required_error: 'Email is required',
      invalid_type_error: 'Name must be a string',
    })
    .email({message: 'Invalid email address'}),

  password: z
    .string({
      required_error: 'Password is required',
      invalid_type_error: 'Invalid Password',
    })
    .min(6, {message: 'Password Must be at least 6 character long'}),
});
