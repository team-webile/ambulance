import React from 'react';
import {Modal} from 'react-native';
import Box from '../core/Box';
import Text from '../core/Text';
import {colors} from '~/themes';

import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import VStack from '../core/VStack';
import {HStack, Pressable} from '../core';

const SimpleModal = ({
  isModalVisible,
  children,
  handleCancel,
  handleOk,
  noButton,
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
          {children}
          {noButton ? null : (
            <HStack justifyContent="flex-end" gap={moderateScale(12)}>
              <Pressable onPress={handleCancel}>
                <Text type="B17" color={colors.darkGray}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable onPress={handleOk}>
                <Text type="B17" color={colors.primary}>
                  OK
                </Text>
              </Pressable>
            </HStack>
          )}
        </Box>
      </VStack>
    </Modal>
  );
};

export default SimpleModal;
