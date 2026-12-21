import React from 'react';
import {ScrollView as ScrollList} from 'react-native';

import {ViewStyle} from '~/types/stylesheetTypes/ViewStyle';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
} from 'react-native';
import {LayoutStyle} from '~/types/stylesheetTypes/LayoutStyle';

export interface ScrollViewProps {}

type ScrollViewTypeProps = {
  scrollRef?: any;
  children?: React.ReactNode;
  contentContainerStyle?: ViewStyle; // Styling for the content container
  horizontal?: boolean; // Whether to scroll horizontally
  showsHorizontalScrollIndicator?: boolean; // Whether to show horizontal scroll indicator
  showsVerticalScrollIndicator?: boolean; // Whether to show vertical scroll indicator
  scrollEventThrottle?: number; // Throttling for scroll events
  refreshControl?: RefreshControl; // Pull-to-refresh control
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; // Callback for scroll events
  onScrollBeginDrag?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; // Callback when scrolling begins
  onScrollEndDrag?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; // Callback when scrolling ends
  onMomentumScrollBegin?: (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => void; // Callback when momentum scrolling begins
  onMomentumScrollEnd?: (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => void; // Callback when momentum scrolling ends
} & ViewStyle &
  LayoutStyle &
  ScrollViewProps;
const ScrollView: React.FC<ScrollViewTypeProps> = ({
  contentContainerStyle,
  horizontal,
  showsHorizontalScrollIndicator,
  showsVerticalScrollIndicator,
  scrollEventThrottle,
  refreshControl,
  onScroll,
  onScrollBeginDrag,
  onScrollEndDrag,
  onMomentumScrollBegin,
  onMomentumScrollEnd,
  children,
  scrollRef,
  ...props
}) => {
  return (
    <ScrollList
      ref={scrollRef}
      style={[{...props}]}
      contentContainerStyle={contentContainerStyle}
      horizontal={horizontal}
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      scrollEventThrottle={scrollEventThrottle}
      refreshControl={refreshControl}
      onScroll={onScroll}
      onScrollBeginDrag={onScrollBeginDrag}
      onScrollEndDrag={onScrollEndDrag}
      onMomentumScrollBegin={onMomentumScrollBegin}
      onMomentumScrollEnd={onMomentumScrollEnd}>
      {children}
    </ScrollList>
  );
};

export default React.memo(ScrollView);
