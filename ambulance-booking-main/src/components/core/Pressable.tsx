import React, {useRef} from 'react';
import {Pressable as Press, Animated} from 'react-native';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';
import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';

type BoxProps = {
  style?: object;
  children?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  onOpacity?: boolean;
  scaleValue?: number;
} & ViewStyle &
  LayoutStyle;

const Pressable: React.FC<BoxProps> = ({
  children,
  onPress,
  style,
  disabled,
  scaleValue = 0.95,
  onOpacity,
  ...props
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: scaleValue,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };
  const boxStyles: ViewStyle = {
    ...style,
    ...props,
  };
  return (
    <Press
      disabled={disabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({pressed}) => [
        {
          transform: [{scale: parseFloat(scaleAnim._value)}],
          opacity: onOpacity ? 1 : pressed ? 0.9 : 1,
        },
        boxStyles,
      ]}>
      {children}
    </Press>
  );
};

export default Pressable;
