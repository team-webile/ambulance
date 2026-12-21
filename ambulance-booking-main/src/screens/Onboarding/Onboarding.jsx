import React, {useState} from 'react';
import {ScrollView, Dimensions, StatusBar} from 'react-native';
import SliderOne from './SliderOne';
import SliderTwo from './SlideTwo';
import SliderThree from './SlideThree';
import Box from '~/components/core/Box';
import {MAIN_STACK} from '~/utils/enums/routeName';

const {width} = Dimensions.get('window');

const Onboarding = ({navigation}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const scrollViewRef = React.createRef();

  const handleScroll = event => {
    const {contentOffset} = event.nativeEvent;
    const currentIndex = Math.round(contentOffset.x / width);
    setCurrentPage(currentIndex);
  };

  const goToNextPage = () => {
    const nextPage = currentPage + 1;
    if (nextPage < 3) {
      scrollViewRef.current.scrollTo({x: nextPage * width, animated: true});
    } else {
      navigation.navigate(MAIN_STACK);
    }
  };

  return (
    <Box flex={1}>
      <StatusBar backgroundColor={'transparent'} translucent />
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}>
        <SliderOne onPress={goToNextPage} activeDot={0} />
        <SliderTwo onPress={goToNextPage} activeDot={1} />
        <SliderThree onPress={goToNextPage} activeDot={2} />
      </ScrollView>
    </Box>
  );
};

export default Onboarding;
