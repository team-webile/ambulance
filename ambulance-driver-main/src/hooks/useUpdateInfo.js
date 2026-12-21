import {getVersion} from '~/utils/helpers/getVersion';
import {useGetMethod} from '../api-hooks/useGetMethod';

const useUpdateInfo = () => {
  const {data} = useGetMethod({
    endpoint: '/user/app_versions',
    key: 'app_version',
  });
  const appVersion = getVersion();
  return {
    needUpdate: {
      ios: Number(data?.ios?.upgrade_version) > Number(appVersion),
      android: Number(data?.android?.upgrade_version) > Number(appVersion),
    },
    storeUrl: {
      ios: data?.ios?.storeUrl,
      android: data?.android?.storeUrl,
    },
  };
};

export default useUpdateInfo;
