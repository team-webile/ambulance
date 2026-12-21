import React, {useState} from 'react';
import {StyleSheet} from 'react-native';
import {PanGestureHandler} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {Box} from '~/components/ui';
import {colors} from '~/constants';
import TabBar from '~/screens/ApartmentDetails/component/TabBar';
import {moderateScale, width} from '~/utils/helpers';

const TabView = ({tabs}) => {
  const [index, setIndex] = useState(0); // Active tab index
  const translateX = useSharedValue(0); // Animation for tab movement

  // Animated style for swiping
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{translateX: translateX.value}],
    };
  });

  // Handle tab change on press
  const handleTabPress = i => {
    setIndex(i);
    translateX.value = withSpring(-i * width); // Animate tab change
  };

  // Handle swipe gestures
  const handleGesture = event => {
    const {translationX} = event.nativeEvent;
    translateX.value = translationX - index * width; // Update the translateX based on swipe
  };

  const handleGestureEnd = event => {
    const {translationX, velocityX} = event.nativeEvent;
    const newIndex = index - Math.sign(velocityX); // Determine swipe direction

    if (Math.abs(translationX) > width / 2) {
      if (newIndex >= 0 && newIndex < tabs.length) {
        setIndex(newIndex);
        translateX.value = withSpring(-newIndex * width);
      } else {
        translateX.value = withSpring(-index * width); // Reset if out of bounds
      }
    } else {
      translateX.value = withSpring(-index * width); // Reset if swipe not far enough
    }
  };

  return (
    <Box flex={1}>
      <Box paddingVertical={moderateScale(24)} backgroundColor={colors.white}>
        <TabBar onPress={(_, i) => handleTabPress(i)} activeTab={index} />
      </Box>

      {/* <PanGestureHandler
        onGestureEvent={handleGesture}
        onEnded={handleGestureEnd}
      > */}
      <Animated.View style={[animatedStyle, styles.animatedStyleContainer]}>
        {tabs.map((item, i) => {
          return (
            <Box key={item.title} width={width} height={'100%'}>
              {item.screen}
            </Box>
          );
        })}
      </Animated.View>
      {/* </PanGestureHandler> */}
    </Box>
  );
};

export default TabView;

const styles = StyleSheet.create({
  animatedStyleContainer: {width: width * 3, flex: 1, flexDirection: 'row'},
});
