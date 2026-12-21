import React, {useEffect, useState} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {NavigationContainer} from '@react-navigation/native';
import {setNavigationRef} from '~/utils/helpers/navigate';
import {screenOptions} from '~/themes/screenOptions';
import {ActivityIndicator} from 'react-native';
import DrawerStack from '../Drawer';
import {
  AMBULANCE_BOOKING,
  AUTHED_STACK,
  CARD_DETAILS,
  CHECKOUT_SUCCESS,
  CHECKOUT_SUMMERY,
  DRAWER,
  EDIT_PROFILE,
  FAQ,
  HOME,
  MAIN_STACK,
  NOTIFICATIONS,
  ONBOARDING,
  PAYMENT_HISTORY,
  PAYMENT_SUCCESS,
  PROFILE,
  SIGN_IN,
  SIGN_UP,
  SIGN_UP_SUCCESS,
  STACK_NOTIFICATIONS,
  // ATTENDEE_TICKET_DETAILS,
  // CHAT,
  // CHECKOUT,
  // NUMBER_VERIFICATION,
  // PAYMENT_METHOD,
  // SUBSCRIPTIONS,
  UNAUTHED_STACK,
} from '~/utils/enums/routeName';
// import SignIn, {useAuthStore} from '~/screens/Authentication/SignIn/SignIn';

import {createDrawerNavigator} from '@react-navigation/drawer';
import storage from '~/store/LocalStorage/storage';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import Onboarding from '~/screens/Onboarding/Onboarding';
import SignUp from '~/screens/Authentication/SignUp/SignUp';
import SignIn from '~/screens/Authentication/SignIn/SignIn';
import SignUpSuccess from '~/screens/Authentication/SignUpSuccess';
import Home from '~/screens/Home';
import AmbulanceBooking from '~/screens/Booking/AmbulanceBooking';
import CheckoutSummery from '~/screens/Booking/CheckoutSummery';
import CardDetails from '~/screens/Booking/CardDetails';
import PaymentSuccess from '~/screens/Booking/PaymentSuccess';
import PaymentHistory from '~/screens/PaymentHistory';
import Profile from '~/screens/Drawer/Profile';
import Faq from '~/screens/Drawer/FAQ';
import Notifications from '~/screens/Notifications';
import EditProfile from '~/screens/Drawer/EditProfile';
// import Chat from '~/screens/Drawer/chat';
// import EmptyScreen from '~/components/ScreenComp/EmptyScreen';
// import Checkout from '~/screens/Booking/Checkout';
// import NumberVerification from '~/screens/Authentication/NumberVerification';
// import Subscription from '~/screens/Drawer/Subscription';

// import {useAuthStore} from '~/screens/Authentication/SignIn/SignIn';
// import {
//   SIGN_IN,
//   SIGN_UP,
//   VERIFY_MAIL,
//   FORGOT_PASSWORD,
//   UPDATE_FORGOT_PASSWORD,
//   EVENT_LIST,
//   EVENT_DETAILS,
//   ATTENDEE_LIST,
//   PROFILE,
//   SCAN,
// } from '~/utils/enums/routeName';
// import SignUp from '~/screens/Authentication/SignUp/SignUp';
// import VerifyMail from '~/screens/Authentication/VerifyMail/VerifyMail';
// import UpdateForgotPassword from '~/screens/Authentication/UpdateForgotPassword/UpdateForgotPassword';
// import ForgotPassword from '~/screens/Authentication/ForgotPassword/ForgotPassword';
// import EventList from '~/screens/Events/EventsList/EventList';
// import EventDetails from '~/screens/Events/EventDetails/EventDetails';
// import AttendeeList from '~/screens/Events/Attendeelist/AttendeeList';
// import Profile from '~/screens/Events/Profile/Profile';
// import Scan from '~/screens/Events/Scan/Scan';
// import AttendeeTicketDetails from '~/screens/Events/AttendeeTicketDetails/AttendeeTicketDetails';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const Root = () => {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);
  const [isLoading, setLoading] = useState(true);
  const {setLoggedIn, setUser} = useAuthStore();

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
    const init = async () => {
      try {
        const token = await storage.getData('token');
        const user = await storage.getData('user');
        const tok = !!token;
        setLoggedIn(tok);
        setUser(user);
      } catch (e) {
        setLoggedIn(false);
        setUser({});
      }
      setLoading(false);
    };
    init();
  }, [setLoggedIn, setUser]);

  if (isFirstLaunch === null || isLoading) {
    return null;
  } else {
    return (
      <NavigationContainer
        ref={setNavigationRef}
        fallback={<ActivityIndicator animating />}>
        <Stack.Navigator screenOptions={screenOptions}>
          {isFirstLaunch === true && (
            <Stack.Group>
              <Stack.Screen name={ONBOARDING} component={Onboarding} />
              {/* <Stack.Screen name={MAIN_STACK} component={MainStack} /> */}
            </Stack.Group>
          )}
          <Stack.Screen name={MAIN_STACK} component={MainStack} />
          {/* <Stack.Screen name={ONBOARDING} component={Onboarding} />
          <Stack.Screen name={AMBULANCE_BOOKING} component={SignUp} /> */}
        </Stack.Navigator>
      </NavigationContainer>
    );
  }
};

const MainStack = () => {
  const {loggedIn} = useAuthStore();
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {loggedIn ? (
        <Stack.Screen name={AUTHED_STACK} component={AuthStack} />
      ) : (
        <Stack.Screen name={UNAUTHED_STACK} component={UnAuthStack} />
      )}
    </Stack.Navigator>
  );
};

const UnAuthStack = () => {
  return (
    <Stack.Navigator initialRouteName={SIGN_IN} screenOptions={screenOptions}>
      <Stack.Screen name={SIGN_UP} component={SignUp} />
      <Stack.Screen name={SIGN_UP_SUCCESS} component={SignUpSuccess} />
      <Stack.Screen name={SIGN_IN} component={SignIn} />
    </Stack.Navigator>
  );
};
const drawerContent = props => <DrawerStack {...props} />;
const DrawerWrapper = () => {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerStyle: {
          backgroundColor: 'white',
          width: '80%',
        },
        headerShown: false,
      }}
      drawerContent={drawerContent}>
      <Stack.Screen name={HOME} component={Home} />
      <Stack.Screen name={NOTIFICATIONS} component={Notifications} />
      <Stack.Screen name={FAQ} component={Faq} />
      <Stack.Screen name={PROFILE} component={Profile} />
      <Stack.Screen name={PAYMENT_HISTORY} component={PaymentHistory} />
      {/* <Stack.Screen name={CHAT} component={Chat} />
      <Stack.Screen name={SUBSCRIPTIONS} component={Subscription} />
      <Stack.Screen name={PAYMENT_METHOD} component={CardDetails} />
      <Stack.Screen name={NUMBER_VERIFICATION} component={NumberVerification} /> */}
    </Drawer.Navigator>
  );
};

const AuthStack = () => {
  return (
    <Stack.Navigator initialRouteName={DRAWER} screenOptions={screenOptions}>
      <Stack.Screen name={DRAWER} component={DrawerWrapper} />
      <Stack.Screen name={AMBULANCE_BOOKING} component={AmbulanceBooking} />
      <Stack.Screen name={PAYMENT_SUCCESS} component={PaymentSuccess} />
      <Stack.Screen name={CARD_DETAILS} component={CardDetails} />
      <Stack.Screen name={CHECKOUT_SUCCESS} component={PaymentSuccess} />
      {/* <Stack.Screen name={CHECKOUT} component={Checkout} /> */}
      <Stack.Screen name={CHECKOUT_SUMMERY} component={CheckoutSummery} />
      <Stack.Screen name={EDIT_PROFILE} component={EditProfile} />
      <Stack.Screen name={STACK_NOTIFICATIONS} component={Notifications} />
    </Stack.Navigator>
  );
};

export default Root;
