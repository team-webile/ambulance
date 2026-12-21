import {Platform} from 'react-native';

import RNFS from 'react-native-fs';
import Toast from 'react-native-toast-message';

export const processPdfDonwload = async (pdfUrl, pdf_name) => {
  try {
    const pdfFilePath = Platform.select({
      ios: `${RNFS.DocumentDirectoryPath}/${pdf_name}.pdf`,
      android: `${RNFS.DownloadDirectoryPath}/${pdf_name}.pdf`,
    });
    const downloadDest = pdfFilePath;

    const exists = await RNFS.exists(pdfFilePath);

    if (exists) {
      Toast.show({
        type: 'info',
        text1: 'Info',
        text2: 'PDF already exists at the download folder',
      });
    } else {
      Toast.show({
        type: 'info',
        text1: 'Downloading...',
        text2: 'PDF download inprogress',
        autoHide: false,
      });
      const downloadResult = await RNFS.downloadFile({
        fromUrl: pdfUrl,
        toFile: downloadDest,
      }).promise;
      Toast.hide();
      if (downloadResult.statusCode === 200) {
        Toast.show({
          type: 'success',
          text1: 'Pdf Saved!',
          text2: 'PDF Downloaded Successfully',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error!',
          text2: 'Failed to download PDF',
        });
      }
    }
  } catch (error) {
    Toast.show({
      type: 'error',
      text1: 'Error!',
      text2: 'Failed to download PDF',
    });
  }
};
