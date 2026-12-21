import React from 'react';
import {Pressable as Press} from 'react-native';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

type BoxProps = {
  style?: object;
  children?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  onOpacity?: boolean;
  scaleValue?: number;
  hitSlop?: number;
} & ViewStyle &
  LayoutStyle;

const Pressable: React.FC<BoxProps> = ({
  children,
  onPress,
  style,
  disabled,
  hitSlop,
  ...props
}) => {
  // const scaleAnim = useRef(new Animated.Value(1)).current;

  const boxStyles: ViewStyle = {
    ...style,
    ...props,
  };

  // const animatedStyle = {
  //   transform: [{scale: scaleAnim}],
  //   opacity: onOpacity ? 1 : undefined,
  // };

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
    opacity.value = withSpring(0.7);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
    opacity.value = withSpring(1);
  };

  return (
    <Press
      disabled={disabled}
      onPress={onPress}
      hitSlop={hitSlop}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[boxStyles as object]}>
      <Animated.View style={[animatedStyle]}>{children}</Animated.View>
    </Press>
  );
};

export default Pressable;
