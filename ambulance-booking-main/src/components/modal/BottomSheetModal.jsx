import React, {useEffect, useRef} from 'react';
import {
  View,
  StyleSheet,
  Animated,
  PanResponder,
  Easing,
  TouchableOpacity,
} from 'react-native';
import {colors} from '~/themes';
import {Text} from '../core';

const BottomSheetModal = ({
  isVisible,
  onClose,
  children,
  height = 600,
  backgroundColor,
}) => {
  const panY = useRef(new Animated.Value(isVisible ? 0 : height)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.spring(panY, {
        toValue: 0,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(panY, {
        toValue: height,
        duration: 250,
        easing: Easing.easeOutCubic,
        useNativeDriver: false,
      }).start();
    }
  }, [isVisible, height]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Check if the user is scrolling vertically inside the ScrollView
        const isVerticalScroll = gestureState.dy > 1 || gestureState.dy < -1;
        return isVerticalScroll;
      },
      onPanResponderMove: Animated.event([null, {dy: panY}], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 50) {
          onClose();
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  const translateY = panY.interpolate({
    inputRange: [0, height],
    outputRange: [0, height],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          height: height,
          transform: [{translateY}],
          backgroundColor: backgroundColor ?? colors.primaryLightShade,
        },
      ]}
      //   {...panResponder.panHandlers}
    >
      <TouchableOpacity
        hitSlop={10}
        onPress={onClose}
        style={styles.closeButton}>
        <Text type="S14" color={colors.primary}>
          Close
        </Text>
      </TouchableOpacity>
      <TouchableOpacity hitSlop={10} onPress={onClose}>
        <View style={styles.handle} />
      </TouchableOpacity>

      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,

    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    elevation: 5,
  },
  handle: {
    height: 5,
    width: 50,
    backgroundColor: colors.primary,
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,

    zIndex: 9999,
  },
});

export default BottomSheetModal;
