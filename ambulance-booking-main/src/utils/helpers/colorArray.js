export const colorsArray = colors => {
  return colors
    ?.slice(1, -1)
    .split(',')
    .map(color => color.trim());
};
