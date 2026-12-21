export const getImageSource = item => ({
  uri: item?.imagePath + item?.image || '',
});
