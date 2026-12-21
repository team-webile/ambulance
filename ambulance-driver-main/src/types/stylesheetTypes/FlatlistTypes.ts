import ViewStyle from './ViewStyle';

export default interface FlatListProps<ItemT> {
  data: ItemT[]; // Array of items to render
  renderItem: (info: {item: ItemT; index: number}) => React.ReactElement; // Function to render each item
  keyExtractor: (item: ItemT, index: number) => string; // Function to extract a unique key for each item
  ListHeaderComponent?: React.ComponentType<FlatListProps<ItemT>>; // Optional header component
  ListFooterComponent?: React.ComponentType<FlatListProps<ItemT>>; // Optional footer component
  ItemSeparatorComponent?: React.ComponentType<FlatListProps<ItemT>>; // Optional separator between items
  onEndReached?: () => void; // Callback when end of list is reached
  onEndReachedThreshold?: number; // Threshold for triggering onEndReached
  onRefresh?: () => void; // Callback when list is refreshed
  refreshing?: boolean; // Whether the list is refreshing
  horizontal?: boolean; // Whether to render items horizontally
  initialNumToRender?: number; // Initial number of items to render
  removeClippedSubviews?: boolean; // Whether to remove clipped subviews for performance
  columnWrapperStyle?: ViewStyle;
}
