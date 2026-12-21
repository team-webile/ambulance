export default interface ImageStyleProps {
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number; // Accepts individual corner radii
  borderTopLeftRadius?: number;
  borderTopRightRadius?: number;
  borderBottomLeftRadius?: number;
  borderBottomRightRadius?: number;
  opacity?: number;
  tintColor?: string;
  overlayColor?: string;
  backfaceVisibility?: 'visible' | 'hidden';
  overflow?: 'visible' | 'hidden';
}
