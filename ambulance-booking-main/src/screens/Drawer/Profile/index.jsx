import React, {useState} from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, HStack, Image, Text} from '~/components/core';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import {colors, styles} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import isIOS, {
  deviceWidth,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import {DRAWER, EDIT_PROFILE} from '~/utils/enums/routeName';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useUploadImage} from '~/services/api-hooks/useUploadImage';
import endpoints from '~/utils/enums/endpoints';

import Toast from 'react-native-toast-message';
import {Edit, DropBox, Gallery} from '~/assets/svgs';
import images from '~/assets/images';
import storage from '~/store/LocalStorage/storage';

const Profile = ({navigation}) => {
  const {user, setUser} = useAuthStore();

  const [uploadModal, setUploadModal] = useState(false);
  const {isPending: uploadPending, mutate} = useUploadImage({
    endpoint: endpoints.uploadProfilePicture,
    config: {
      onSuccess: async data => {
        await storage.setData('user', data?.data);
        setUser(data?.data);

        Toast.show({
          type: 'success',
          text1: 'Successful!',
          text2: data?.message,
        });
      },
      onError: err => {
        Toast.show({
          type: 'error',
          text1: 'Upload Fail!',
          text2:
            err.response?.data?.message ||
            'Fail to upload image, try again later.',
        });
      },
    },
  });
  const handlePress = () => navigation.navigate(EDIT_PROFILE);
  // const handlePress = () => navigation.navigate(DRAWER, {screen: EDIT_PROFILE});

  const uploadPhoto = async () => {
    setUploadModal(true);
    // try {
    //   const response = await DocumentPicker.pick({
    //     type: [DocumentPicker.types.images],
    //   });
    //   mutate(response[0]);
    // } catch (err) {}
  };
  const handlePickImage = async () => {
    try {
      await launchImageLibrary({mediaType: 'image'}, response => {
        if (response.didCancel) {
        } else if (response.error || response?.errorCode) {
        } else {
          mutate(response?.assets?.[0]);
        }
        setUploadModal(false);
      });
    } catch (error) {
      setUploadModal(false);
    }
  };

  const handleTakeImage = async () => {
    try {
      // if (isAndroid) {
      //   // On Android, you can request camera permission directly
      //   const cameraPermission = await request('android.permission.CAMERA');
      //   if (cameraPermission !== RESULTS.GRANTED) {
      //     return;
      //   }
      // } else if (isIOS) {
      //   // On iOS, request permission to use the camera

      //   const cameraPermission = await request(PERMISSIONS.IOS.CAMERA);

      //   if (cameraPermission !== RESULTS.GRANTED) {
      //     return;
      //   }
      // }
      await launchCamera({mediaType: 'image'}, response => {
        if (response.didCancel) {
        } else if (response.error || response?.errorCode) {
        } else {
          mutate(response?.assets?.[0]);
        }
      });
      setUploadModal(false);
    } catch (error) {
      setUploadModal(false);
    }
  };
  const onClose = () => {
    setUploadModal(false);
  };
  return (
    <>
      <ScreenWrapper
        title="My Profile"
        rightComp={
          <Pressable onPress={handlePress}>
            <Text type="M15" color={colors.red}>
              Edit
            </Text>
          </Pressable>
        }>
        <Pressable onPress={uploadPhoto}>
          <Box
            alignSelf="center"
            justifyContent="center"
            alignItems="center"
            backgroundColor={colors.primary}
            width={moderateScale(128)}
            borderRadius={100}
            marginTop={moderateScale(40)}
            height={moderateScale(128)}>
            {uploadPending ? (
              <Box
                justifyContent="center"
                width={moderateScale(123)}
                height={moderateScale(123)}
                backgroundColor={colors.border}
                borderRadius={100}>
                <ActivityIndicator />
              </Box>
            ) : (
              <Image
                backgroundColor={colors.border}
                width={moderateScale(123)}
                height={moderateScale(123)}
                borderRadius={100}
                source={
                  user?.profile_image ? {uri: user?.profile_image} : images.User
                }
              />
            )}
            <Box position="absolute" bottom={0} right={moderateScale(5)}>
              <Edit />
            </Box>
          </Box>
        </Pressable>
        {/* <Box
        alignSelf="center"
        justifyContent="center"
        alignItems="center"
        backgroundColor={colors.primary}
        width={moderateScale(128)}
        borderRadius={100}
        marginTop={moderateScale(40)}
        height={moderateScale(128)}>
        <Image
          backgroundColor={colors.border}
          width={moderateScale(123)}
          height={moderateScale(123)}
          borderRadius={100}
        />
      </Box> */}
        <Box marginTop={moderateScale(30)} marginBottom={moderateScale(16)}>
          <Text align={'center'} type="B22">
            {user?.display_name}
          </Text>
        </Box>
        <Box
          backgroundColor={colors.white}
          borderRadius={8}
          style={commonStyle.darkShadow}
          padding={moderateScale(20)}>
          <HStack
            paddingVertical={moderateScale(12)}
            borderBottomColor={colors.border}
            borderBottomWidth={1}
            justifyContent="space-between">
            <Text type="M15">User ID</Text>
            <Text type="M24">#{user?.id}</Text>
          </HStack>
          <HStack
            paddingVertical={moderateScale(12)}
            borderBottomColor={colors.border}
            borderBottomWidth={1}
            justifyContent="space-between">
            <Text type="M15">Name</Text>
            <Text type="M15" color={colors.darkGray}>
              {user?.display_name}
            </Text>
          </HStack>
          <HStack
            paddingVertical={moderateScale(12)}
            borderBottomColor={colors.border}
            borderBottomWidth={1}
            justifyContent="space-between">
            <Text type="M15">Email</Text>
            <Text type="M15" color={colors.darkGray}>
              {user?.email}
            </Text>
          </HStack>
          <HStack
            paddingVertical={moderateScale(12)}
            borderBottomColor={colors.border}
            borderBottomWidth={1}
            justifyContent="space-between">
            <Text type="M15">Phone</Text>
            <Text type="M15" color={colors.darkGray}>
              {user?.contact_number || '-'}
            </Text>
          </HStack>
        </Box>
      </ScreenWrapper>
      <UploadItemsModal
        onClose={onClose}
        visible={uploadModal}
        uploadPhoto={handlePickImage}
        uploadCamera={handleTakeImage}
      />
    </>
  );
};

const UploadItemsModal = ({
  visible,
  onClose,
  uploadPhoto,
  uploadCamera,
  uploadFile,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.flex}
        onPress={onClose} // This will handle overlay click
        activeOpacity={1}>
        <TouchableWithoutFeedback>
          <Box
            backgroundColor="rgba(145, 158, 171, 0.42)"
            flex={1}
            justifyContent="center"
            paddingHorizontal={moderateScale(35)}
            alignItems="center">
            <TouchableOpacity
              style={{justifyContent: 'center', alignItems: 'center'}} // This will handle main content click
              activeOpacity={1}>
              <Box
                width={deviceWidth - 40}
                paddingVertical={moderateScale(20)}
                paddingHorizontal={moderateScale(14)}
                borderRadius={16}
                gap={moderateScale(20)}
                backgroundColor={colors.white}>
                <ItemsCard
                  onPress={uploadPhoto}
                  title="Photo Library"
                  icon={<Gallery />}
                />

                <ItemsCard
                  title="Camera"
                  icon={
                    <Box marginRight={moderateScale(4)}>
                      <DropBox />
                    </Box>
                  }
                  onPress={uploadCamera}
                />
              </Box>
            </TouchableOpacity>
          </Box>
        </TouchableWithoutFeedback>
      </TouchableOpacity>
    </Modal>
  );
};
const ItemsCard = ({title, icon, onPress}) => {
  return (
    <Pressable onPress={onPress}>
      <HStack
        borderRadius={8}
        backgroundColor={colors.border}
        paddingVertical={moderateScale(14)}
        paddingHorizontal={moderateScale(14)}
        justifyContent="space-between">
        <Text type="R18" color={colors.darkGray}>
          {title}
        </Text>
        {icon}
      </HStack>
    </Pressable>
  );
};

export default Profile;
