import {
  ActivityIndicator,
  ActivityIndicatorBase,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {memo} from 'react';
import VStack from './VStack';
import {colors} from '~/themes';

const Loader = () => {
  return (
    <VStack flex={1} justifyContent="center" alignItems="center">
      <ActivityIndicator color={colors.primary} animating />
    </VStack>
  );
};

export default memo(Loader);

const styles = StyleSheet.create({});
