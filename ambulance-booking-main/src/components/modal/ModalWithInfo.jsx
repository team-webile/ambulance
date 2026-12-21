import React from 'react';
import {Modal, TouchableOpacity} from 'react-native';
import Box from '../core/Box';
import Text from '../core/Text';
import {colors} from '~/themes';

import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import VStack from '../core/VStack';
import GradientBox from '../core/GradientBox';
import {TCross} from '~/assets/svgs';

const ModalWithInfo = ({title, subTitle, onPress, isModalVisible}) => {
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <VStack
        justifyContent="center"
        alignItems="center"
        backgroundColor="rgba(21, 41, 75, .5)">
        <GradientBox
          backgroundColor={colors.white}
          borderRadius={10}
          width={'90%'}
          position="relative"
          alignItems="center">
          <Box marginBottom={40} marginTop={10} padding={moderateScale(18)}>
            <Text
              marginBottom={moderateScale(12)}
              type="B16"
              align="center"
              color={colors.white}>
              {title}
            </Text>
            <Text type="R12" align="center" color={colors.white}>
              {subTitle}
            </Text>
          </Box>
          <Box position="absolute" top={10} right={10}>
            <TouchableOpacity onPress={onPress} hitSlop={10}>
              <TCross />
            </TouchableOpacity>
          </Box>
        </GradientBox>
      </VStack>
    </Modal>
  );
};

export default ModalWithInfo;
