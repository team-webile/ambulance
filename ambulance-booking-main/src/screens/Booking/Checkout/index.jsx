import React from 'react';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, Button, HStack, Text} from '~/components/core';
import {colors} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {CHECKOUT_SUMMERY} from '~/utils/enums/routeName';

const Checkout = ({navigation}) => {
  return (
    <ScreenWrapper title="Checkout">
      <Box
        marginTop={moderateScale(20)}
        borderRadius={10}
        backgroundColor={colors.white}
        paddingVertical={moderateScale(20)}
        paddingHorizontal={moderateScale(24)}
        style={commonStyle.shadow}
        gap={moderateScale(14)}>
        <Text type="S16">Checkout Info.</Text>
        <HStack justifyContent="space-between">
          <Text type="M14">Order</Text>
          <Text type="M14" color={colors.darkGray}>
            #50
          </Text>
        </HStack>
        <HStack justifyContent="space-between">
          <Text type="M14">Ambulance Service</Text>
          <Text type="M14" color={colors.darkGray}>
            $100.00
          </Text>
        </HStack>
        <HStack justifyContent="space-between">
          <Text type="M14">Processing fee 5 %</Text>
          <Text type="M14" color={colors.darkGray}>
            $5.00
          </Text>
        </HStack>
        <HStack justifyContent="space-between">
          <Text type="M14">Total</Text>
          <Text type="M14" color={colors.darkGray}>
            $105.00
          </Text>
        </HStack>
      </Box>
      <Box flex={1} justifyContent="flex-end" marginBottom={moderateScale(25)}>
        <Button
          text="Go to Checkout"
          onPress={() => navigation.navigate(CHECKOUT_SUMMERY)}
        />
      </Box>
    </ScreenWrapper>
  );
};

export default Checkout;
