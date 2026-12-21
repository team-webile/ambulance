import React from 'react';
import {Modal, Pressable} from 'react-native';
import Box from '../core/Box';
import Text from '../core/Text';
import {colors, styles} from '~/themes';
import HStack from '../core/HStack';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import VStack from '../core/VStack';
import GradientBox from '../core/GradientBox';

const ModalView = ({
  title,
  subTitle,
  onPressCancel,
  onPressYes,
  cancelText,
  yesText,
  isModalVisible,
}) => {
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
          alignItems="center">
          <Box padding={moderateScale(18)}>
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
          <Box height={2} backgroundColor={colors.white} width={'100%'} />
          <HStack justifyContent="space-between" flexGrow={1}>
            <Pressable onPress={onPressCancel} style={styles.halfWidth}>
              <Text
                paddingVertical={moderateScale(14)}
                color={colors.white}
                type="B16"
                align="center">
                {cancelText}
              </Text>
            </Pressable>
            <Box width={2} backgroundColor={colors.white} height={'100%'} />
            <Pressable onPress={onPressYes} style={styles.halfWidth}>
              <Text
                paddingVertical={moderateScale(14)}
                color={colors.white}
                type="B16"
                align="center">
                {yesText}
              </Text>
            </Pressable>
          </HStack>
        </GradientBox>
      </VStack>
    </Modal>
  );
};

export default ModalView;
