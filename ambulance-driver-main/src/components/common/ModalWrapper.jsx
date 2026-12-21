import React from 'react';
import {Modal, StatusBar} from 'react-native';

import {Box} from '../ui';
import {colors} from '~/constants';
import {moderateScale} from '~/utils/helpers';

const ModalWrapper = ({children, visible, close}) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={close}>
      <StatusBar backgroundColor={'rgba(21, 41, 75, .5)'} />

      <Box
        flex={1}
        justifyContent="center"
        alignItems="center"
        backgroundColor="rgba(21, 41, 75, .5)">
        <Box
          backgroundColor={colors.white}
          borderRadius={10}
          width={'90%'}
          padding={moderateScale(14)}
          alignItems="center">
          {children}
        </Box>
      </Box>
    </Modal>
  );
};

export default ModalWrapper;
