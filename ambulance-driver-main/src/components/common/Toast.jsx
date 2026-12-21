import React, {useEffect, useState, useCallback} from 'react';
import {StyleSheet} from 'react-native';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';
import {colors} from '~/constants';
import {HStack, Pressable, Text} from '../ui';
import {CrossWhite} from '~/assets/svgs';
import {moderateScale} from '~/utils/helpers';

export const showToast = (type = 'success', text1, text2) =>
  global.showToastConfig.show(type, text1, text2);
const Toast = ({}) => {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState();

  const translateY = useSharedValue(100);

  const showToastConfig = useCallback(
    (t, text1, text2) => {
      setType(t);
      setMessage(`${text1 || ''} ${text2 || ''}`);
      setVisible(true);

      translateY.value = withTiming(0, {
        duration: 300,
        easing: Easing.out(Easing.ease),
      });

      setTimeout(() => {
        translateY.value = withTiming(100, {
          duration: 300,
          easing: Easing.in(Easing.ease),
        });
        setTimeout(() => setVisible(false), 500);
      }, 3000);
    },
    [translateY],
  );

  useEffect(() => {
    global.showToastConfig = {
      show: showToastConfig,
    };
  }, [showToastConfig]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{translateY: translateY.value}],
    };
  });
  const handleCross = () => {
    translateY.value = withTiming(100, {
      duration: 300,
      easing: Easing.in(Easing.ease),
    });
    setTimeout(() => setVisible(false), 500);
  };
  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        animatedStyle,
        type === 'success' ? styles.success : styles.error,
      ]}>
      <HStack
        paddingHorizontal={moderateScale(6)}
        justifyContent="space-between">
        <Text color={'white'} type="M15">
          {message}
        </Text>
        <Pressable hitSlop={10} onPress={handleCross}>
          <CrossWhite />
        </Pressable>
      </HStack>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
    margin: 16,
    borderRadius: 8,
    zIndex: 1000,
  },
  success: {
    backgroundColor: colors.green,
  },
  error: {
    backgroundColor: colors.red,
  },
  text: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 15,
  },
});

export default Toast;
