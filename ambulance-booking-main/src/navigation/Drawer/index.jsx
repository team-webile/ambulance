import {useQueryClient} from '@tanstack/react-query';

import React, {useState} from 'react';
import {Pressable, TouchableOpacity} from 'react-native';
import images from '~/assets/images';
import {
  Cross,
  DAbout,
  DFaq,
  DHistory,
  DLogout,
  DNotification,
  DPayment,
  DProfile,
  DSubscription,
  Free,
} from '~/assets/svgs';
// import {AlertLogout, DrawerEvents, DrawerLogout} from '~/assets/svgs';
import {
  Box,
  Center,
  HStack,
  Image,
  Loader,
  ScrollView,
  Text,
} from '~/components/core';
import ModalAlertWhite from '~/components/modal/ModalAlertWhite';

import {useGetMethod} from '~/services/api-hooks/useGetMethod';
import storage from '~/store/LocalStorage/storage';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import {colors} from '~/themes';
import {
  moderateScale,
  statusbarHeight,
} from '~/utils/DimensionsUtils/dimensionsUtils';
import endpoints from '~/utils/enums/endpoints';
import {
  CARD_DETAILS,
  CHAT,
  DRAWER,
  FAQ,
  HOME,
  MAIN_STACK,
  NOTIFICATIONS,
  NUMBER_VERIFICATION,
  PAYMENT_HISTORY,
  PAYMENT_METHOD,
  PROFILE,
  SUBSCRIPTIONS,
} from '~/utils/enums/routeName';
import {getVersion} from '~/utils/helpers/getVersion';

const Drawer = ({navigation}) => {
  const {setLoggedIn} = useAuthStore();
  const [isModalVisible, setModalVisible] = useState(false);
  const [modalText, setModalText] = useState('');
  const {user} = useAuthStore();
  // const {isPending, data} = useGetMethod({
  //   endpoint: endpoints.profile,
  //   key: endpoints.profile,
  // });
  const items = [
    {
      icon: <DProfile />,
      text: 'Profile',
      onPress: () => navigation.navigate(PROFILE),
    },
    // {
    //   icon: <DPayment />,
    //   text: 'Payment Method',
    //   onPress: () => navigation.navigate(PAYMENT_METHOD),
    // },
    {
      icon: <DHistory />,
      text: 'Payment History',
      onPress: () => navigation.navigate(PAYMENT_HISTORY),
    },
    {
      icon: <DNotification />,
      text: 'Notifications',
      onPress: () => navigation.navigate(NOTIFICATIONS),
    },
    {
      icon: <DFaq />,
      text: 'FAQ',
      onPress: () => navigation.navigate(FAQ),
    },
    // {
    //   icon: <DSubscription />,
    //   text: 'Subscription',
    //   onPress: () => navigation.navigate(SUBSCRIPTIONS),
    // },
    // {
    //   icon: <DAbout />,
    //   text: 'About',
    //   onPress: () => navigation.navigate(DRAWER),
    // },
    // {
    //   icon: <DAbout />,
    //   text: 'Customer Support',
    //   onPress: () => navigation.navigate(CHAT),
    // },
    // {
    //   icon: <DAbout />,
    //   text: 'Number Verification',
    //   onPress: () => navigation.navigate(NUMBER_VERIFICATION),
    // },
    {
      icon: <DLogout />,
      text: 'Logout',
      onPress: () => {
        setModalVisible(true);
        setModalText('Are you sure\nyou want to sign out?');
      },
    },
    // {
    //   icon: <DrawerChangePassword />,
    //   text: 'Change Password',
    //   onPress: () => null,
    // },
    // {
    //   icon: <DrawerDeleteAccount />,
    //   text: 'Delete account',
    //   onPress: () => {
    //     setModalVisible(true);
    //     setModalText('Are you sure\nyou want to delete your account?');
    //   },
    // },
  ];
  // const user = data?.data;
  const queryClient = useQueryClient();
  // return
  // isPending ? (
  //   <Loader />
  // ) : (

  return (
    <>
      <Box
        flex={1}
        padding={moderateScale(15)}
        backgroundColor={colors.backgroundColor}
        paddingTop={statusbarHeight}>
        <Box marginTop={moderateScale(20)} flex={1}>
          <Pressable onPress={navigation.closeDrawer}>
            <Cross />
          </Pressable>
          <Box marginTop={moderateScale(20)} gap={moderateScale(8)}>
            <HStack justifyContent="space-between" gap={moderateScale(12)}>
              <HStack gap={moderateScale(12)}>
                <Box
                  width={moderateScale(46)}
                  height={moderateScale(46)}
                  borderRadius={100}
                  justifyContent="center"
                  alignItems="center"
                  backgroundColor={colors.primary}>
                  <Image
                    // source={user?.imagePath ? {uri: user?.imagePath} : images.Avatar}

                    width={moderateScale(44)}
                    height={moderateScale(44)}
                    backgroundColor={colors.border}
                    borderRadius={100}
                  />
                </Box>
                <Box>
                  <Text type="S20">{user?.display_name}</Text>
                  <Text type="R18" color={colors.darkGray}>
                    User ID: #{user?.id}
                  </Text>
                </Box>
              </HStack>
              <Free />
            </HStack>
          </Box>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Box gap={moderateScale(10)} marginTop={moderateScale(25)}>
              {items?.map((item, index) => (
                <TouchableOpacity onPress={item.onPress} key={index}>
                  <HStack
                    paddingHorizontal={moderateScale(12)}
                    borderRadius={10}
                    backgroundColor={colors.white}
                    paddingVertical={moderateScale(20)}
                    gap={moderateScale(15)}
                    justifyContent="flex-start">
                    {item?.icon}

                    <Text type="R18" color={colors.darkGray}>
                      {item.text}
                    </Text>
                  </HStack>
                </TouchableOpacity>
              ))}
            </Box>
            <Box height={40} />
          </ScrollView>
        </Box>
      </Box>

      <ModalAlertWhite
        isModalVisible={isModalVisible}
        // icon={<Alert />}
        titleColor={colors.darkBlue}
        title={'Are you sure you want to logout?'}
        yesText="Yes"
        noText="Cancel"
        onPressCancel={() => setModalVisible(false)}
        onPressYes={async () => {
          setModalVisible(false);
          queryClient.clear();
          await storage.clearData('token');
          setLoggedIn(false);

          await navigation.reset({
            index: 1,
            routes: [{name: MAIN_STACK}],
          });
        }}
      />
    </>
  );
};
export default Drawer;
