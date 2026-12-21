import {BaseToast, ErrorToast} from 'react-native-toast-message';

/*
  1. Create the config
*/
export const toastConfig = {
  /*
    Overwrite 'success' type,
    by modifying the existing `BaseToast` component
  */

  success: props => (
    <BaseToast
      {...props}
      style={{borderLeftColor: '#0850F2', backgroundColor: '#1B1B1E'}}
      contentContainerStyle={{paddingHorizontal: 15}}
      text1Style={{
        color: 'white',
        fontWeight: 500,
        fontSize: 14,
      }}
      text2Style={{
        color: 'white',
        fontWeight: 400,
        fontSize: 12,
      }}
    />
  ),
  /*
    Overwrite 'error' type,
    by modifying the existing `ErrorToast` component
  */
  error: props => (
    <ErrorToast
      {...props}
      style={{borderLeftColor: 'red', backgroundColor: '#1B1B1E'}}
      contentContainerStyle={{paddingHorizontal: 15}}
      text1Style={{
        color: 'white',
        fontWeight: 500,
        fontSize: 14,
      }}
      text2Style={{
        color: 'white',
        fontWeight: 400,
        fontSize: 12,
      }}
    />
  ),
};
