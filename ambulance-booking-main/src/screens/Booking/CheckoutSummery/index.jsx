import React, {useState} from 'react';
import {Pressable} from 'react-native';
import {Bank, Check, CreditCard, Pay, Uncheck} from '~/assets/svgs';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {
  Box,
  Button,
  HStack,
  Text,
  OutlineButton,
  DashDivider,
} from '~/components/core';
import BottomSheetModal from '~/components/modal/BottomSheetModal';
import {usePostMethod} from '~/services/api-hooks/usePostMethod';
import {colors} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import endpoints from '~/utils/enums/endpoints';
import {CARD_DETAILS, CHECKOUT_SUCCESS} from '~/utils/enums/routeName';
import Toast from 'react-native-toast-message';

const CheckoutSummery = ({navigation, route}) => {
  const payload = route?.params?.payload;
  const [isVisible, setIsVisible] = useState(false);
  const [selected, setSelected] = useState({
    credit: false,
    debit: false,
    cash: false,
  });
  const open = () => setIsVisible(true);
  const close = () => setIsVisible(false);

  const {isPending, mutate} = usePostMethod({
    endpoint: endpoints.placeOrder,
    config: {
      onSuccess: async data => {
        // queryClient.invalidateQueries({queryKey: ['transactions']});
        navigation.navigate(CHECKOUT_SUCCESS, {
          order_id: data?.data?.order_id,
          message: 'Booking',
        });
      },
      onError: err => {
        if (err.response.data.msg) {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: err.response.data.msg,
          });
        }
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
  const handlePress = type => {
    if (type) {
      const paymentInfo = {
        amount: payload.amount,
        booking_id: payload?.booking_id,
        payment_type: 'stripe',
        cardType: type === 'credit' ? 'Credit Card' : 'Debit Card',
      };
      navigation.navigate(CARD_DETAILS, {
        paymentInfo,
      });
    } else {
      mutate({
        amount: payload.amount,
        booking_id: payload?.booking_id,
        payment_type: 'cash',
      });
    }
    setIsVisible(false);
  };
  return (
    <ScreenWrapper title="Checkout">
      <Box
        marginTop={moderateScale(10)}
        borderRadius={10}
        backgroundColor={colors.white}
        paddingVertical={moderateScale(20)}
        paddingHorizontal={moderateScale(24)}
        style={commonStyle.shadow}
        gap={moderateScale(14)}>
        <Text type="S18">Summary</Text>
        <HStack justifyContent="space-between">
          <Text type="R14">Order</Text>
          <Box
            backgroundColor={colors.primary}
            paddingHorizontal={moderateScale(20)}
            paddingVertical={moderateScale(4)}
            borderRadius={8}>
            <Text type="B12" color={colors.white}>
              {payload.order}
            </Text>
          </Box>
        </HStack>
        <HStack justifyContent="space-between">
          <Text type="R14">Ambulance Service</Text>
          <Text type="B12" color={colors.primary}>
            ${payload.serviceAmount.toFixed(2)}
          </Text>
        </HStack>
        <HStack justifyContent="space-between">
          <Text type="R14">Processing fee 5%</Text>
          <Text type="B12" color={colors.primary}>
            ${payload.processingFee.toFixed(2)}
          </Text>
        </HStack>
        <HStack justifyContent="space-between">
          <Text type="M14"></Text>
          <Text type="B20">
            $<Text type="B48">{payload.amount.toFixed(2)}</Text>
          </Text>
        </HStack>
        <DashDivider color={colors.border} />
        <HStack justifyContent="space-between">
          <Text type="B18">Total Billed</Text>
          <Text type="B18">${payload.amount.toFixed(2)}*</Text>
        </HStack>
        <DashDivider color={colors.border} />
        <Button text="Pay Now" onPress={open} />
        <OutlineButton
          text="Pay at Location"
          isLoading={isPending}
          onPress={() => handlePress(null)}
        />
        <HStack gap={moderateScale(8)}>
          <Pay />
          <Text type="S14">Secure payment</Text>
        </HStack>
        <Text align="center" type="R12" color={colors.darkGray}>
          This is a secure 128-bit SSL encrypted payment
        </Text>
      </Box>
      <BottomSheetModal
        isVisible={isVisible}
        backgroundColor={colors.white}
        height={moderateScale(400)}
        onClose={close}>
        <Box
          backgroundColor={colors.white}
          gap={moderateScale(24)}
          paddingVertical={moderateScale(20)}
          paddingHorizontal={moderateScale(8)}>
          <Text type="B16">Select Your Payment Method</Text>
          <Pressable
            onPress={() => {
              setSelected(prev => ({
                credit: true,
              }));
              handlePress('credit');
            }}>
            <HStack
              justifyContent="space-between"
              paddingVertical={moderateScale(20)}
              paddingHorizontal={moderateScale(24)}
              borderRadius={12}
              backgroundColor={colors.white}
              style={commonStyle.darkShadow}>
              <HStack gap={moderateScale(16)}>
                <CreditCard />
                <Text type="B16">Credit Card</Text>
              </HStack>
              {selected.credit ? <Check /> : <Uncheck />}
            </HStack>
          </Pressable>
          <Pressable
            onPress={() => {
              setSelected(prev => ({
                debit: true,
              }));

              handlePress('debit');
            }}>
            <HStack
              justifyContent="space-between"
              paddingVertical={moderateScale(20)}
              paddingHorizontal={moderateScale(24)}
              borderRadius={12}
              backgroundColor={colors.white}
              style={commonStyle.darkShadow}>
              <HStack gap={moderateScale(16)}>
                <CreditCard />
                <Text type="B16">Debit Card</Text>
              </HStack>
              {selected.debit ? <Check /> : <Uncheck />}
            </HStack>
          </Pressable>
          {/* <Pressable
            onPress={() => {
              setSelected(prev => ({
                cash: true,
              }));

              handlePress();
            }}>
            <HStack
              justifyContent="space-between"
              paddingVertical={moderateScale(20)}
              paddingHorizontal={moderateScale(24)}
              borderRadius={12}
              backgroundColor={colors.white}
              style={commonStyle.darkShadow}>
              <HStack gap={moderateScale(16)}>
                <Bank />
                <Text type="B16">Pay at Location</Text>
              </HStack>
              {selected.cash ? <Check /> : <Uncheck />}
            </HStack>
          </Pressable> */}
        </Box>
      </BottomSheetModal>
    </ScreenWrapper>
  );
};

export default CheckoutSummery;
