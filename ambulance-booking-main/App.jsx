/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import 'react-native-gesture-handler';
import React, {useEffect, useState} from 'react';
import {StatusBar} from 'react-native';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {toastConfig} from '~/themes/toastStyle';
import Root from '~/navigation/Root/Root';

import NetInfo from '@react-native-community/netinfo';
import {colors} from '~/themes';
// import OnlineManager from '~/components/modal/OnlineManager';
// import UpgradeVersion from '~/components/modal/UpgradeVersion';

const mutationCache = new MutationCache({
  onError: error => {
    console.log('mutationCache', error);
  },
});

const queryCache = new QueryCache({
  onError: e => {
    console.log('mutationCache', e);
  },
});

const client = new QueryClient({
  mutationCache: mutationCache,
  queryCache: queryCache,
  defaultOptions: {queries: {retry: 0}, mutations: {retry: 0}},
});

function App() {
  const [isConnected, setIsConnected] = useState(true); // Initial state assumed to be connected

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });

    return () => {
      unsubscribe(); // Cleanup function to unsubscribe from NetInfo events
    };
  }, []);

  const onRetry = () => {
    NetInfo.refresh().then(state => {
      setIsConnected(state.isConnected);

      if (state.isConnected) {
        Toast.show({
          type: 'info',
          text1: 'Success!',
          text2: 'Back Online!',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error!',
          text2: 'Check you internet connection',
        });
      }
    });
  };

  return (
    <QueryClientProvider client={client}>
      <StatusBar
        backgroundColor={colors.backgroundColor}
        barStyle="dark-content"
        translucent
      />
      <Root />
      {/* <UpgradeVersion /> */}
      {/* <OnlineManager visible={isConnected} onRetry={onRetry} /> */}
      <Toast
        config={toastConfig}
        position="bottom"
        onPress={() => Toast.hide()}
      />
    </QueryClientProvider>
  );
}

export default App;
