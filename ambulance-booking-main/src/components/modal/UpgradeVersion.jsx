import {Linking, Modal, StyleSheet, TouchableOpacity, View} from 'react-native';
import React from 'react';

import {colors} from '~/themes';
import {setOnlineMangerRef} from '~/utils/helpers/openModal';

import useUpdateInfo from '~/services/hooks/useUpdateInfo';
import {Box, Image, Text} from '../core';
import images from '~/assets/images';
import isIOS, {
  deviceHeight,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';

const UpgradeVersion = () => {
  const {needUpdate, storeUrl} = useUpdateInfo();
  const openAppStore = () => {
    // storeUrl = 'https://apps.apple.com/app/idYOUR_APP_ID'; // Replace 'YOUR_APP_ID' with your app's ID
    // storeUrl = 'market://details?id=YOUR_APP_PACKAGE'; // Replace 'YOUR_APP_PACKAGE' with your app's package name

    Linking.openURL(isIOS ? storeUrl?.ios : storeUrl?.android).catch(err =>
      console.error('An error occurred: ', err),
    );
  };

  return (
    <Modal
      ref={setOnlineMangerRef}
      visible={isIOS ? needUpdate?.ios : needUpdate?.android}
      animationType="fade"
      transparent={true}
      statusBarTranslucent={true}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Box>
            <Image
              width={'100%'}
              height={deviceHeight / 2}
              resizeMode="cover"
              source={images.Rocket}
            />
          </Box>
          <Box padding={20}>
            <Box height={moderateScale(30)} />
            <Text align="center" type="B24" color={colors.darkBlue}>
              Time for an Upgrade
            </Text>
            <Box height={moderateScale(30)} />
            <Text type="M16" align="center" color={colors.darkGray}>
              Please update Tikkets Scanner App for an imporve experience. This
              version is no longer supported.
            </Text>
          </Box>
        </View>
        <TouchableOpacity style={styles.btn} onPress={openAppStore}>
          <Text style={styles.retryButtonText}>Upgrade Now</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  modalContent: {
    flex: 1,
  },
  modalText: {
    fontSize: moderateScale(18),
    marginBottom: moderateScale(20),
  },
  retryButton: {
    backgroundColor: 'green',
    padding: moderateScale(10),
    borderRadius: 5,
  },
  retryButtonText: {
    color: colors.white,
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  btn: {
    backgroundColor: '#69D1DF',
    borderRadius: 12,
    paddingVertical: moderateScale(12),
    marginBottom: moderateScale(40),
    marginHorizontal: moderateScale(25),
    zIndex: 9999,
  },
});

export default UpgradeVersion;
