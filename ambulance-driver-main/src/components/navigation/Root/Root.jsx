import React, {useEffect, useState} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {NavigationContainer} from '@react-navigation/native';
import {setNavigationRef} from '~/utils/helpers/navigate';

import {ActivityIndicator} from 'react-native';

import storage from '~/store/LocalStorage/storage';

import Loader from '~/components/ui/Loader';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import routename from '~/utils/enums/routename';
import {screenOptions} from '~/utils/helpers/screenOptions';
import {endpoint, storagekey} from '~/utils/enums';
import {useGetMethod} from '~/api/api-hooks/useGetMethod';

const Stack = createNativeStackNavigator();
const Root = () => {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);

  // Initial state assumed to be connected
  const [initialLoading, setInitialLoading] = useState(false);
  const {setLoggedIn, loggedIn, setUser} = useAuthStore();
  const {isPending, data} = useGetMethod({
    endpoint: endpoint.me,
    key: endpoint.me,
    enabled: !!loggedIn,
  });
  useEffect(() => {
    setInitialLoading(true);
    const init = async () => {
      try {
        const token = await storage.getData(storagekey.TOKEN);
        // const user_details = await storage.getData(storagekey.USER_DETAILS);

        const tok = !!token;
        setLoggedIn(tok);
        // setUser(user_details);
        setInitialLoading(false);
      } catch (e) {
        setInitialLoading(false);
        setLoggedIn(false);
        setUser({});
      }
    };
    init();
  }, [setLoggedIn, setUser]);

  useEffect(() => {
    async function check() {
      try {
        const alreadyLaunched = await AsyncStorage.getItem('alreadyLaunched');
        setIsFirstLaunch(alreadyLaunched === null);
        if (!alreadyLaunched) {
          await AsyncStorage.setItem('alreadyLaunched', JSON.stringify(true));
        }
      } catch (error) {
        console.error('Error reading/writing to AsyncStorage:', error);
      }
    }
    check();
  }, []);

  useEffect(() => {
    if (data?.data) {
      setUser(data?.data);
    }
  }, [data, setUser]);
  if (initialLoading || isPending) return <Loader />;

  return (
    <NavigationContainer
      ref={setNavigationRef}
      // linking={linking}
      fallback={<ActivityIndicator animating />}>
      <Stack.Navigator screenOptions={screenOptions}>
        {isFirstLaunch && (
          <>{/* <Stack.Screen name={ONBOARDING} component={Onboarding} /> */}</>
        )}

        <Stack.Screen name={routename.MAIN_STACK} component={MainStack} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const MainStack = () => {
  const {loggedIn} = useAuthStore();
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {loggedIn ? (
        <Stack.Screen name={routename.AUTHED_STACK} component={AuthStack} />
      ) : (
        <Stack.Screen name={routename.UNAUTHED_STACK} component={UnAuthStack} />
      )}
    </Stack.Navigator>
  );
};

const UnAuthStack = () => {
  return (
    <Stack.Navigator
      initialRouteName={routename.AUTH_INTO}
      screenOptions={screenOptions}></Stack.Navigator>
  );
};

const AuthStack = () => {
  return (
    <Stack.Navigator
      initialRouteName={routename.TAB_STACK}
      screenOptions={screenOptions}></Stack.Navigator>
  );
};

export default Root;
