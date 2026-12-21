import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
} from 'react-native';
import ViewStyle from './ViewStyle';

export default interface ScrollViewProps {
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
}
