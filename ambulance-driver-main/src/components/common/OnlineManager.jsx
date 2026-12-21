import React from 'react';
import {Modal, StyleSheet, TouchableOpacity, View} from 'react-native';

import {colors} from '~/themes';
import {setOnlineMangerRef} from '~/utils/helpers/openModal';
import Text from '../core/Text';

import HStack from '../core/HStack';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
// import {Retry} from '~/assets/svgs';

const OnlineManager = ({visible, onRetry}) => {
  if (visible === null) {
    return;
  }
  return (
    <Modal
      ref={setOnlineMangerRef}
      visible={!visible}
      animationType="fade"
      transparent={true}
      statusBarTranslucent={true}>
      <View style={styles.modalContainer}>
        <TouchableOpacity onPress={onRetry}>
          <HStack gap={moderateScale(10)} marginBottom={moderateScale(10)}>
            {/* <Retry /> */}
            <Text style={styles.retryButtonText}>Retry</Text>
          </HStack>
        </TouchableOpacity>
        <Text color={colors.white}>You are currently offline</Text>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: colors.green,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 18,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default OnlineManager;
