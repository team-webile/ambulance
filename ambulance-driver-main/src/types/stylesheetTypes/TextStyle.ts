export default interface TextStyle {
  /** Font */
  fontFamily?: string;
  fontSize?: number;
  fontStyle?: 'normal' | 'italic';
  fontWeight?:
    | 'normal'
    | 'bold'
    | '100'
    | '200'
    | '300'
    | '400'
    | '500'
    | '600'
    | '700'
    | '800'
    | '900';
  fontVariant?: string;
  textDecorationLine?:
    | 'none'
    | 'underline'
    | 'line-through'
    | 'underline line-through';
  textDecorationStyle?: 'solid' | 'double' | 'dotted' | 'dashed' | 'wavy';
  textDecorationColor?: string;
  letterSpacing?: number;
  lineHeight?: number;

  /** Color */
  color?: string;

  /** Alignment */
  textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
  textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center';

  /** Decoration */
  textShadowColor?: string;
  textShadowOffset?: {
    width?: number;
    height?: number;
  };
  textShadowRadius?: number;

  /** Other */
  writingDirection?: 'auto' | 'ltr' | 'rtl';
  includeFontPadding?: boolean;
  textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase';
  opacity?: number;
}
