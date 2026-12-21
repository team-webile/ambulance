import endpoints from '~/utils/enums/endpoints';
import {useGetMethod} from '../api-hooks/useGetMethod';

export const useUser = () => {
  const response = useGetMethod({
    endpoint: endpoints.profile,
    key: endpoints.profile,
  });
  return {...response};
};
