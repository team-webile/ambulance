export const imageDimensions = dimensions => {
  return dimensions?.split(',').map(num => parseFloat(num));
};
