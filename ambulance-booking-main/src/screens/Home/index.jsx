import React, {useEffect, useState} from 'react';
import {Linking, TouchableOpacity} from 'react-native';
import {Call, HamBurger, Logo, Notification, Whatsapp} from '~/assets/svgs';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, HStack, Image, Pressable, Text} from '~/components/core';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import {colors} from '~/themes';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import {
  AMBULANCE_BOOKING,
  DRAWER,
  NOTIFICATIONS,
  STACK_NOTIFICATIONS,
} from '~/utils/enums/routeName';
import MapView, {
  Marker,
  AnimatedRegion,
  Animated,
  MarkerAnimated,
} from 'react-native-maps';
import useLocation from '~/services/hooks/useLocation';
const Home = ({navigation}) => {
  // const openDrawer = () => navigation.navigate(DRAWER);
  const openDrawer = () => navigation.openDrawer();
  const handleBook = () => navigation.navigate(AMBULANCE_BOOKING);

  return (
    <ScreenWrapper>
      <Header openDrawer={openDrawer} navigation={navigation} />
      <BookingCard handleBook={handleBook} />
      <MapWrapper />
      <InteractionCard />
    </ScreenWrapper>
  );
};

const Header = ({navigation, openDrawer}) => {
  const handlePress = () => navigation.navigate(STACK_NOTIFICATIONS);
  return (
    <HStack justifyContent="space-between">
      <HStack gap={moderateScale(20)}>
        <TouchableOpacity onPress={openDrawer}>
          <HamBurger />
        </TouchableOpacity>

        <Logo />
      </HStack>
      <Pressable onPress={handlePress}>
        <Notification />
      </Pressable>
    </HStack>
  );
};
const BookingCard = ({handleBook}) => {
  const {user} = useAuthStore();
  return (
    <HStack
      marginTop={moderateScale(16)}
      justifyContent="space-between"
      gap={moderateScale(20)}
      flexWrap="wrap">
      <Pressable
        flex={1}
        borderRadius={10}
        height={moderateScale(120)}
        justifyContent="center"
        paddingHorizontal={moderateScale(8)}
        backgroundColor={colors.primary}
        onPress={handleBook}>
        <Text type="S24" color={colors.white}>
          Book An{'\n'}Ambulance
        </Text>
      </Pressable>
      <Box
        flex={1}
        borderRadius={10}
        height={moderateScale(120)}
        justifyContent="center"
        paddingHorizontal={moderateScale(8)}
        backgroundColor={colors.primaryLight}>
        <Text type="S15" color={colors.primary}>
          User ID
        </Text>
        <Text lineHeight={12} type="S36" color={colors.primary}>
          #{user?.id}
        </Text>
      </Box>
    </HStack>
  );
};

const MapWrapper = () => {
  const {location, hasPermission} = useLocation();
  // useEffect(() => {
  //   Geolocation.getCurrentPosition(pos => {
  //     const crd = pos.coords;
  //     setPosition({
  //       latitude: crd.latitude,
  //       longitude: crd.longitude,
  //       latitudeDelta: 0.0421,
  //       longitudeDelta: 0.0421,
  //     });
  //   }).catch(err => {
  //     console.log(err);
  //   });
  // }, []);
  const getInitialState = () => {
    return new AnimatedRegion({
      latitude: location?.coords?.latitude || 0,
      longitude: location?.coords?.longitude || 0,
      latitudeDelta: 0.0421,
      longitudeDelta: 0.0421,
    });
  };

  const reg = {
    latitude: location?.coords?.latitude || 0,
    longitude: location?.coords?.longitude || 0,
    latitudeDelta: 0.0421,
    longitudeDelta: 0.0421,
  };

  return (
    <Box
      borderRadius={8}
      overflow="hidden"
      flex={1}
      marginTop={moderateScale(30)}>
      <MapView
        showsUserLocation={true}
        showsMyLocationButton={true}
        followsUserLocation={true}
        showsCompass={true}
        scrollEnabled={true}
        zoomEnabled={true}
        pitchEnabled={true}
        rotateEnabled={true}
        region={reg}
        style={{
          flex: 1,
          borderRadius: 8,
          overflow: 'hidden',
        }}>
        <MarkerAnimated coordinate={reg} />
      </MapView>
    </Box>
  );
};
const InteractionCard = () => {
  const openWhatsApp = () => {
    let url = 'whatsapp://send?text=Hello'; // You can customize the text if needed

    return Linking.openURL(url);
  };
  const openCall = (phoneNumber = 911) => {
    let url = `tel:${phoneNumber}`;
    return Linking.openURL(url);
  };
  return (
    <HStack
      marginBottom={moderateScale(25)}
      marginTop={moderateScale(16)}
      justifyContent="space-between"
      gap={moderateScale(8)}
      flexWrap="wrap">
      <Pressable
        flex={1}
        borderRadius={10}
        justifyContent="center"
        paddingHorizontal={moderateScale(8)}
        paddingVertical={moderateScale(12)}
        borderWidth={1}
        borderColor={colors.border2}
        onPress={openWhatsApp}>
        <HStack justifyContent="flex-start" gap={4}>
          <Whatsapp />
          <Box>
            <Text type="S13" color={colors.black}>
              Call via WhatsApp
            </Text>
            <Text type={'R8'} color={colors.black}>
              152 Ambulance available
            </Text>
          </Box>
        </HStack>
      </Pressable>
      <Pressable
        flex={1}
        borderRadius={10}
        justifyContent="center"
        paddingHorizontal={moderateScale(8)}
        paddingVertical={moderateScale(12)}
        borderWidth={1}
        backgroundColor={colors.primary}
        borderColor={colors.primary}
        onPress={openCall}>
        <HStack justifyContent="flex-start" gap={4}>
          <Call />
          <Box>
            <Text type="S13" color={colors.white}>
              Call via Phone
            </Text>
            <Text type={'R8'} color={colors.white}>
              120 Ambulance
            </Text>
          </Box>
        </HStack>
      </Pressable>
    </HStack>
  );
};
export default Home;
