export default interface ViewStyle {
  /** Layout */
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
  position?: 'relative' | 'absolute' | 'static';
  top?: number | string;
  right?: number | string;
  bottom?: number | string;
  left?: number | string;
  gap?: number | string;

  /** Dimensions */
  width?: number | string;
  height?: number | string;
  minWidth?: number | string;
  minHeight?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;

  /** Styling */
  backgroundColor?: string;

  opacity?: number;
  zIndex?: number;
  borderBottomColor?: string;
  borderBottomEndRadius?: number;
  borderBottomLeftRadius?: number;
  borderBottomRightRadius?: number;
  borderBottomStartRadius?: number;
  borderStartEndRadius?: number;
  borderStartStartRadius?: number;
  borderEndEndRadius?: number;
  borderEndStartRadius?: number;
  borderBottomWidth?: number;
  borderColor?: string;
  borderCurveiOS?: number;
  borderEndColor?: string;
  borderLeftColor?: string;
  borderLeftWidth?: number;
  borderRadius?: number | Array<number>;
  borderRightColor?: string;
  borderRightWidth?: number;
  borderStartColor?: string;
  borderStyle?: string;
  borderTopColor?: string;
  borderTopEndRadius?: number;
  borderTopLeftRadius?: number;
  borderTopRightRadius?: number;
  borderTopStartRadius?: number;
  borderTopWidth?: number;
  borderWidth?: number;

  /** Other */
  padding?: number | number[] | string | string[];
  margin?: number | number[] | string | string[];
  shadowColor?: string;
  shadowOffset?:
    | {
        top: number;
        left: number;
      }
    | {
        top: number;
        left: number;
        width: number;
        height: number;
      };
  shadowOpacity?: number;
  shadowRadius?: number;
  transform?: string;
  rotate?: number;
  scale?: number | Array<number>;
  translateX?: number;
  translateY?: number;
  skewX?: number;
  skewY?: number;
  aspectRatio?: number;
  overflow?: 'visible' | 'hidden' | 'scroll';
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
