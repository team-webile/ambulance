import React from 'react';
import {Pressable} from 'react-native';
import images from '~/assets/images';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, Image, Text, Input, Button} from '~/components/core';
import {usePostMethod} from '~/services/api-hooks/usePostMethod';
import {colors} from '~/themes';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {
  AUTHED_STACK,
  FORGOT_PASSWORD,
  MAIN_STACK,
  SIGN_UP,
} from '~/utils/enums/routeName';
import Toast from 'react-native-toast-message';
import storage from '~/store/LocalStorage/storage';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import ControlledInput from '~/components/common/ContorlInput';
import endpoints from '~/utils/enums/endpoints';
import {useAuthStore} from '~/store/StateManager/useAuthStore';

const SignIn = ({navigation}) => {
  const {setLoggedIn, setUser} = useAuthStore();
  const {isPending, mutate} = usePostMethod({
    endpoint: endpoints.login,
    config: {
      onSuccess: async data => {
        if (data?.data?.api_token) {
          await storage.setData('token', data?.data?.api_token);
          await storage.setData('user', data?.data);
          setLoggedIn(true);
          setUser(data?.data);
          await navigation.reset({
            index: 1,
            routes: [{name: MAIN_STACK}],
          });
        }
      },
      onError: err => {
        Toast.show({
          type: 'error',
          text1: 'Fail to login',
          text2: err.response?.data?.message,
        });
        // if (err?.response?.data?.token) {
        //   navigation.navigate(LOGIN_WITH_PHONE, {
        //     token: err?.response?.data?.token,
        //   });
        // } else {
        //   Toast.show({
        //     type: 'error',
        //     text1: 'Fail to login',
        //     text2: err.response?.data?.error,
        //   });
        // }
      },
    },
  });
  const {
    control,
    handleSubmit,

    formState: {errors},
  } = useForm({
    resolver: zodResolver(schema),
  });
  const onSubmit = async data => {
    // const device_token = await storage.getData('fcm_token');
    mutate({...data, user_type: 'rider'});
  };
  const handleForgotPassword = () => {
    navigation.navigate(FORGOT_PASSWORD);
  };
  return (
    <ScreenWrapper flex={1}>
      <Box marginTop={moderateScale(50)}>
        <Image
          source={images.kano}
          width={moderateScale(150)}
          height={moderateScale(90)}
          alignSelf="center"
        />
      </Box>
      <Box flexGrow={1} justifyContent="flex-end">
        <Box
          borderRadius={10}
          backgroundColor={colors.white}
          paddingVertical={moderateScale(20)}
          paddingHorizontal={moderateScale(12)}>
          <Text align="center" type="S14">
            Sign in to your account
          </Text>
          <Box height={moderateScale(16)} />
          <Pressable onPress={() => navigation.navigate(SIGN_UP)}>
            <Text align="center" type="S14">
              New user? <Text color={colors.red}>Create an account</Text>
            </Text>
          </Pressable>
          <Box height={moderateScale(16)} />
          <Box gap={moderateScale(16)} flexGrow={1}>
            <ControlledInput
              placeholder="Enter email"
              control={control}
              name={'email'}
              error={errors.email}
              color={colors.darkGray}
            />
            <ControlledInput
              placeholder="Enter Password"
              control={control}
              name={'password'}
              color={colors.darkGray}
              error={errors.password}
              password
            />
            {/* <Input placeholder="Email Address" />
            <Input placeholder="Password" password /> */}
          </Box>
          <Box height={moderateScale(8)} />
          <Pressable onPress={handleForgotPassword}>
            <Text align="right" textDecorationLine="underline" type="R14">
              Forgot Password?
            </Text>
          </Pressable>
        </Box>
        <Box height={moderateScale(30)} />
        <Button
          text="Login"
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
    </ScreenWrapper>
  );
};

export default SignIn;
const schema = z.object({
  email: z
    .string({
      required_error: 'Email field is required',
    })
    .email({
      message: 'Invalid email address',
    }),
  password: z.string({
    required_error: 'password field is required',
  }),
});
