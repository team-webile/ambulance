export default interface LayoutStyle {
  /** Flexbox layout */
  flex?: number | string | Array<number | string> | Object;
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justifyContent?:
    | 'flex-start'
    | 'flex-end'
    | 'center'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  alignSelf?:
    | 'auto'
    | 'flex-start'
    | 'flex-end'
    | 'center'
    | 'stretch'
    | 'baseline';

  /** Positioning */
  position?: 'relative' | 'absolute' | 'static';
  top?: number | string;
  right?: number | string;
  bottom?: number | string;
  left?: number | string;

  /** Dimensions */
  width?: number | string;
  height?: number | string;
  minWidth?: number | string;
  minHeight?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;

  /** Z-index */
  zIndex?: number;

  /** Spacing */
  margin?: number | string;
  marginTop?: number | string;
  marginRight?: number | string;
  marginBottom?: number | string;
  marginLeft?: number | string;
  marginHorizontal?: number | string;
  marginVertical?: number | string;
  padding?: number | string;
  paddingTop?: number | string;
  paddingRight?: number | string;
  paddingBottom?: number | string;
  paddingLeft?: number | string;
  paddingHorizontal?: number | string;
  paddingVertical?: number | string;

  /** Other layout-related properties */
  borderColor?: string;
  borderRadius?: number;
  borderBottomWidth?: number;
  borderEndWidth?: number;
  borderLeftWidth?: number;
  borderRightWidth?: number;
  borderStartWidth?: number;
  borderTopWidth?: number;
  borderWidth?: number;

  /** Other layout-related properties */
  display?:
    | 'flex'
    | 'none'
    | 'inline'
    | 'inline-flex'
    | 'block'
    | 'table'
    | 'table-row'
    | 'table-row-reverse'
    | 'table-cell'
    | 'table-column'
    | 'table-column-reverse'
    | 'absolute'
    | 'relative'
    | 'fixed';
  flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  flexShrink?: number;
  flexGrow?: number;
  alignContent?:
    | 'flex-start'
    | 'flex-end'
    | 'center'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
}
