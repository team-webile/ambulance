export default interface ShadowProps {
  shadowColor?: string;
  shadowOffset?:
    | {
        width?: number;
        height?: number;
      }
    | {
        top: number;
        left: number;
      };
  shadowOpacity?: number;
  shadowRadius?: number;
}
