import {zodResolver} from '@hookform/resolvers/zod';
import React, {useRef} from 'react';
import {useForm} from 'react-hook-form';
import {Keyboard} from 'react-native';
import images from '~/assets/images';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, Image, Text, HStack, Button, ScrollView} from '~/components/core';
import {colors, styles} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {z} from 'zod';
import ControlledInput from '~/components/common/ContorlInput';
import {KeyBoardAvoidWrapper} from '~/components/common/KeyBoardAvoidWrapper';
import {usePostMethod} from '~/services/api-hooks/usePostMethod';
import Toast from 'react-native-toast-message';
import endpoints from '~/utils/enums/endpoints';
import {CHECKOUT_SUCCESS} from '~/utils/enums/routeName';

const CardDetails = ({navigation, route}) => {
  const payload = route?.params?.paymentInfo;
  const cardNumber = useRef(null);
  const cardName = useRef(null);
  const cardExpiry = useRef(null);
  const cardCVC = useRef(null);
  const {
    control,
    handleSubmit,
    watch,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(schema),
  });
  // const queryClient = useQueryClient();
  const {
    cardNumber: card_number,
    cardName: card_name,
    expiryDate,
    CVC,
  } = watch();
  const {isPending, mutate} = usePostMethod({
    endpoint: endpoints.placeOrder,
    config: {
      onSuccess: async data => {
        // queryClient.invalidateQueries({queryKey: ['transactions']});
        navigation.navigate(CHECKOUT_SUCCESS, {
          message: 'Payment',
        });
      },
      onError: err => {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: err.response.data.error,
        });
        // if (err.response.data.msg) {
        // }
        // else {
        //   const error = err.response.data.error;
        //   Object.values(error).map((item, index) => {
        //     Toast.show({
        //       type: 'error',
        //       text1: 'Error!',
        //       text2: item[index],
        //     });
        //   });
        // }
      },
    },
  });

  const handlePress = data => {
    Keyboard.dismiss();
    const parts = data.expiryDate.split('/');

    const exp_month = parts[0].trim();
    const exp_year = parts[1].trim();
    const body = {
      ...payload,
      card_number: data.cardNumber,
      exp_month,
      exp_year,
      cvc: data.CVC,
    };

    mutate(body);
  };

  const handleFocus = ref => {
    ref?.current?.focus();
  };
  return (
    <ScreenWrapper title="Card Details">
      <KeyBoardAvoidWrapper contentContainerStyle={styles.flex}>
        <ScrollView>
          <Box position="relative" height={moderateScale(217)}>
            <Image source={images.CardBg} width={'100%'} height={'100%'} />
            <Box gap={8} top={64} position="absolute" left={20}>
              <Text color={colors.white} type="M22">
                {card_name || 'JOHN CARTER'}
              </Text>
              <Text color={colors.white} type="M22">
                {card_number || '**** **** **** **92'}
              </Text>
              <Text color={colors.white} type="M13">
                CARD EXPIRY {expiryDate || '02/30'}
              </Text>
              <Text color={colors.white} type="M13">
                CVV {CVC || '***'}
              </Text>
            </Box>
          </Box>

          <Box
            paddingHorizontal={moderateScale(20)}
            marginVertical={moderateScale(24)}>
            <Text type="S18">{payload?.cardType}</Text>
          </Box>

          <Box
            borderRadius={10}
            style={commonStyle.darkShadow}
            gap={moderateScale(20)}
            backgroundColor={colors.white}
            paddingHorizontal={moderateScale(20)}
            paddingVertical={moderateScale(20)}>
            <ControlledInput
              control={control}
              name="cardName"
              placeholder={'Name on Card'}
              refName={cardName}
              onSubmitEditing={() => handleFocus(cardNumber)}
              error={errors.cardName}
              capText
            />

            <ControlledInput
              control={control}
              name="cardNumber"
              placeholder={'Card Number'}
              refName={cardNumber}
              cardNumberInput
              onSubmitEditing={() => handleFocus(cardExpiry)}
              maxLength={19}
              keyboardType={'number-pad'}
              error={errors.cardNumber}
            />

            <HStack
              justifyContent="space-between"
              flexWrap="wrap"
              gap={moderateScale(16)}>
              <Box flex={1}>
                <ControlledInput
                  control={control}
                  name="expiryDate"
                  placeholder={'MM/YY'}
                  refName={cardExpiry}
                  cardExpiryInput
                  onSubmitEditing={() => handleFocus(cardCVC)}
                  maxLength={7}
                  keyboardType={'number-pad'}
                  error={errors.expiryDate}
                />
              </Box>
              <Box flex={1}>
                <ControlledInput
                  control={control}
                  name="CVC"
                  placeholder={'CVC'}
                  refName={cardCVC}
                  onSubmitEditing={() => {
                    Keyboard.dismiss();
                    handleSubmit(handlePress);
                  }}
                  maxLength={3}
                  returnKeyType="done"
                  keyboardType="number-pad"
                  error={errors.CVC}
                />
              </Box>
            </HStack>
          </Box>
          <Button
            marginTop={moderateScale(40)}
            text={`Pay USD $${payload.amount.toFixed(2)}`}
            onPress={handleSubmit(handlePress)}
            isLoading={isPending}
          />
        </ScrollView>
        {/* <Box
          borderRadius={10}
          style={commonStyle.darkShadow}
          gap={moderateScale(20)}
          backgroundColor={colors.white}
          paddingHorizontal={moderateScale(20)}
          paddingVertical={moderateScale(20)}>
          <Input placeholder="Name on Card" />
          <Input placeholder="Name on Card" />
          <HStack
            justifyContent="space-between"
            flexWrap="wrap"
            gap={moderateScale(16)}>
            <Input style={{flex: 1}} placeholder="Exp" />
            <Input style={{flex: 1}} placeholder="CVV" />
          </HStack>
        </Box>
        <Box
          flex={1}
          justifyContent="flex-end"
          marginBottom={moderateScale(25)}>
          <Button
            text="Pay USD$200.00"
            onPress={() => navigation.navigate(CHECKOUT_SUCCESS)}
          />
        </Box> */}
      </KeyBoardAvoidWrapper>
    </ScreenWrapper>
  );
};

export default CardDetails;

const schema = z.object({
  cardNumber: z
    .string({
      required_error: 'Card Number field is required',
      invalid_type_error: 'Amount must be a number',
    })
    .regex(/^\d{4}( \d{4}){3}$/, {
      message: 'Card number must be 16 digits long',
    }),
  cardName: z
    .string({
      required_error: 'Card Name field is required',
      invalid_type_error: 'Amount must be a number',
    })
    .min(2, {message: 'Cardholder name must be at least 2 characters long'}),
  expiryDate: z
    .string({
      required_error: 'Date field is required',
    })
    .length(7, {message: 'Invalid Expiry Date'}),
  CVC: z
    .string({
      required_error: 'CVC field is required',
      invalid_type_error: 'CVC must be a number',
    })
    .length(3, {message: 'CVC must be 3 digits long'}),
});
