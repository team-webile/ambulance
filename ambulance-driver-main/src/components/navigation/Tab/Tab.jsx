/* eslint-disable react/no-unstable-nested-components */

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import React from 'react';
import {
  FloatingBtn,
  TAHome,
  TAInsights,
  TAListing,
  TAProfile,
  TAShared,
  THome,
  TInsights,
  TListing,
  TProfile,
  TShared,
  TabBooking,
} from '~/assets/svgs';
import routename from '~/utils/enums/routename';
import Home from '~/screens/Home';
import {Box, HStack, Text} from '~/components/ui';
import {colors, flex} from '~/constants';
import Profile from '~/screens/Profile';
import {routeName} from '~/utils/enums';
import {moderateScale} from '~/utils/helpers';
import {TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import RequestAService from '~/screens/RequestAService';
import BookOrCreate from '~/screens/BookOrCreate';
import SharedApartment from '~/screens/SharedApartment';
import ApartmentList from '~/screens/ApartmentList';

const BottomTab = createBottomTabNavigator();

const TabStack = () => {
  return (
    <BottomTab.Navigator
      screenOptions={{
        headerShown: false,
        style: {
          borderWidth: 0,
          borderTopColor: 'red',
          // borderTopColor: '#66666666',
          backgroundColor: 'white',
          elevation: 0,
        },
        tabBarStyle: {
          borderTopColor: 'white',
        },
      }}
      tabBar={props => <CustomTabBar {...props} />}
      initialRouteName={routename.HOME}>
      <BottomTab.Screen
        name={routename.HOME}
        component={Home}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <TAHome /> : <THome />;
          },
          tabBarLabel: ({focused}) => {
            return focused ? (
              <Text type="B18" color={colors.text}>
                Home
              </Text>
            ) : (
              <Text type="M18" color={colors.subText}>
                Home
              </Text>
            );
          },
        }}
      />
      <BottomTab.Screen
        name={routename.APARTMENTS}
        component={ApartmentList}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <TAHome /> : <THome />;
          },
          tabBarLabel: ({focused}) => {
            return focused ? (
              <Text type="B18" color={colors.text}>
                Home
              </Text>
            ) : (
              <Text type="M18" color={colors.subText}>
                Home
              </Text>
            );
          },
        }}
      />
      <BottomTab.Screen
        name={routename.BOOK_OR_CREATE}
        component={BookOrCreate}
        options={{
          tabBarShowLabel: false,
          tabBarIcon: ({focused}) => {
            return (
              <Box>
                <FloatingBtn />
              </Box>
            );
          },
        }}
      />
      <BottomTab.Screen
        name={routename.SHARED_APARTMENTS}
        component={SharedApartment}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <TAProfile /> : <TProfile />;
          },
          tabBarLabel: ({focused}) => {
            return focused ? (
              <Text type="B18" color={colors.text}>
                Profile
              </Text>
            ) : (
              <Text type="M18" color={colors.subText}>
                Profile
              </Text>
            );
          },
        }}
      />
      <BottomTab.Screen
        name={routename.SETTINGS}
        component={Profile}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <TAProfile /> : <TProfile />;
          },
          tabBarLabel: ({focused}) => {
            return focused ? (
              <Text type="B18" color={colors.text}>
                Profile
              </Text>
            ) : (
              <Text type="M18" color={colors.subText}>
                Profile
              </Text>
            );
          },
        }}
      />
    </BottomTab.Navigator>
  );
};

export default TabStack;
const CustomTabBar = ({state, descriptors, navigation}) => {
  const focusedOptions = descriptors[state.routes[state.index].key].options;
  const {navigate} = useNavigation();

  if (focusedOptions.tabBarVisible === false) {
    return null;
  }

  return (
    <HStack
      height={moderateScale(90)}
      width={'100%'}
      backgroundColor={colors.white}
      gap={moderateScale(10)}
      borderTopRightRadius={15}
      paddingVertical={moderateScale(16)}
      paddingHorizontal={moderateScale(20)}
      borderTopLeftRadius={15}>
      {state.routes.map((route, index) => {
        const {options} = descriptors[route.key];

        const isFocused = state.index === index;

        const onPress = () => {
          if (index === 2) return navigate(routeName.BOOK_OR_CREATE);

          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={isFocused ? {selected: true} : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            style={flex.flex}
            onLongPress={onLongPress}
            key={route.name}>
            {isFocused ? (
              <Box
                gap={moderateScale(4)}
                flex={1}
                justifyContent="center"
                alignItems="center">
                {getIcon(isFocused, route.name)}
                <Text type="B16" color={colors.text}>
                  {getRouteName(route.name)}
                </Text>
              </Box>
            ) : (
              <Box
                gap={moderateScale(4)}
                flex={1}
                justifyContent="center"
                alignItems="center">
                {getIcon(isFocused, route.name)}
                <Text type="M16" color={colors.subText}>
                  {getRouteName(route.name)}
                </Text>
              </Box>
            )}
          </TouchableOpacity>
        );
      })}
    </HStack>
  );
};

const getIcon = (isFocused, name) => {
  switch (name) {
    case routeName.HOME:
      return isFocused ? <TAHome /> : <THome />;

    case routeName.APARTMENTS:
      return isFocused ? <TAListing /> : <TListing />;
    case routeName.BOOK_OR_CREATE:
      return isFocused ? <FloatingBtn /> : <FloatingBtn />;
    case routeName.SHARED_APARTMENTS:
      return isFocused ? <TAShared /> : <TShared />;
    case routeName.SETTINGS:
      return isFocused ? <TAProfile /> : <TProfile />;
  }
};
const getRouteName = name => {
  switch (name) {
    case routeName.HOME:
      return 'Hjem';
    case routeName.APARTMENTS:
      return 'Boliger';
    case routeName.BOOK_OR_CREATE:
      return '';
    case routeName.SHARED_APARTMENTS:
      return 'Delt';
    case routeName.SETTINGS:
      return 'Profil';
  }
};
