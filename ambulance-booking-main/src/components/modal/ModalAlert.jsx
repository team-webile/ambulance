import React from 'react';
import {Modal} from 'react-native';
import Box from '../core/Box';
import Text from '../core/Text';
import {colors} from '~/themes';

import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import VStack from '../core/VStack';
import {Center, GradientBox, HStack, OutlineButton} from '../core';

const ModalAlert = ({
  title,
  icon,
  onPressYes,
  onPressCancel,
  isModalVisible,
  titleColor,
  yesText,
  noText,
  singleText,
  singleButton,
  colors: clr,
  subText,
}) => {
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <VStack
        justifyContent="center"
        alignItems="center"
        backgroundColor="rgba(0, 0, 0, 0.55)">
        <GradientBox
          colors={clr}
          borderRadius={10}
          width={'90%'}
          padding={moderateScale(18)}
          position="relative">
          <Center>{icon}</Center>
          <Box paddingVertical={moderateScale(20)}>
            <Text
              marginBottom={moderateScale(8)}
              type="M20"
              align="center"
              color={titleColor ?? colors.darkGray}>
              {title}
            </Text>
            {subText && (
              <Text
                marginBottom={moderateScale(12)}
                type="M14"
                align="center"
                color={titleColor ?? colors.darkGray}>
                {subText}
              </Text>
            )}
          </Box>
          {singleText ? (
            <OutlineButton
              text={singleText}
              backgroundColor={colors.white}
              color={colors.darkBlue}
              onPress={singleButton}
            />
          ) : (
            <HStack justifyContent="space-between" gap={moderateScale(15)}>
              <Box flex={1}>
                <OutlineButton
                  text={noText ?? 'Cancel'}
                  color={colors.white}
                  onPress={onPressCancel}
                  borderColor={colors.white}
                />
              </Box>
              <Box flex={1}>
                <OutlineButton
                  text={yesText ?? 'Sure'}
                  onPress={onPressYes}
                  color={colors.darkBlue}
                  backgroundColor={colors.white}
                  borderColor={colors.white}
                />
              </Box>
            </HStack>
          )}
        </GradientBox>
      </VStack>
    </Modal>
  );
};

export default ModalAlert;
