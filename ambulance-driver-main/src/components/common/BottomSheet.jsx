import React from 'react';
import {StyleSheet, TouchableWithoutFeedback} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import {height as hei, moderateScale} from '~/utils/helpers';
import {DragBar} from '~/assets/svgs';
import {Pressable} from '../ui';

export const BACKDROP_COLOR = 'rgba(0, 0, 0, 0.3)';
const BottomSheet = ({
  isOpen,
  toggleSheet,
  duration = 300,
  input,
  children,
}) => {
  const height = useSharedValue(0);

  const progress = useDerivedValue(() =>
    withTiming(isOpen.value ? 0 : 1, {duration}),
  );
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{translateY: progress.value * 2 * height.value}],
  }));
  const backgroundColorSheetStyle = {
    backgroundColor: 'white',
  };
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    zIndex: isOpen.value
      ? 1
      : withDelay(duration, withTiming(-1, {duration: 0})),
  }));

  return (
    <>
      <TouchableWithoutFeedback onPress={toggleSheet}>
        <Animated.View style={[sheetStyles.backdrop, backdropStyle]} />
      </TouchableWithoutFeedback>
      <Animated.View
        onLayout={e => {
          height.value = e.nativeEvent.layout.height;
        }}
        style={[sheetStyles.sheet, sheetStyle, backgroundColorSheetStyle]}>
        <Pressable alignItems="center" hitSlop={10} onPress={toggleSheet}>
          <DragBar />
        </Pressable>
        {children}
      </Animated.View>
    </>
  );
};

export default BottomSheet;

const sheetStyles = StyleSheet.create({
  sheet: {
    padding: moderateScale(24),
    minHeight: moderateScale(150),
    maxHeight: hei - (hei / 100) * 15,
    width: '100%',
    position: 'absolute',
    bottom: 0,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    zIndex: 2,
    backgroundColor: 'red',
  },
  backdrop: Object.assign(Object.assign({}, StyleSheet.absoluteFillObject), {
    backgroundColor: 'rgba(9, 16, 29, 0.60)',
  }),
});
