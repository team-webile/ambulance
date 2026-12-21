import React from 'react';
import {Modal} from 'react-native';
import Box from '../core/Box';
import Text from '../core/Text';
import {colors} from '~/themes';

import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import VStack from '../core/VStack';
import {Button, Center, HStack, OutlineButton} from '../core';

const ModalAlertWhite = ({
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
}) => {
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <VStack
        justifyContent="center"
        alignItems="center"
        backgroundColor="rgba(0, 0, 0, 0.55)">
        <Box
          backgroundColor="white"
          borderRadius={10}
          width={'90%'}
          padding={moderateScale(18)}
          position="relative">
          <Center>{icon}</Center>
          <Box paddingVertical={moderateScale(20)}>
            <Text
              marginBottom={moderateScale(12)}
              type="M20"
              align="center"
              color={titleColor ?? colors.darkGray}>
              {title}
            </Text>
          </Box>
          {singleText ? (
            <Button text={singleText} onPress={singleButton} />
          ) : (
            <HStack justifyContent="space-between" gap={moderateScale(15)}>
              <Box flex={1}>
                <OutlineButton
                  text={noText ?? 'Cancel'}
                  color={colors.darkBlue}
                  onPress={onPressCancel}
                />
              </Box>
              <Box flex={1}>
                <Button text={yesText ?? 'Sure'} onPress={onPressYes} />
              </Box>
            </HStack>
          )}
        </Box>
      </VStack>
    </Modal>
  );
};

export default ModalAlertWhite;
