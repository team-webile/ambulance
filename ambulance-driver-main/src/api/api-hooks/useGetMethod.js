import {useQuery} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async (endpoint, query, onSuccess) => {
  return axios
    .get(endpoint, {
      params: {...query},
    })
    .then(res => {
      res?.data && onSuccess && onSuccess(res?.data);
      return res.data;
    });
};

export function useGetMethod({endpoint, query, key, config}) {
  return useQuery({
    queryKey: [endpoint, query, key],
    // queryKey: typeof key === 'string' ? [key] : key,

    queryFn: () => fetch(endpoint, query, config?.onSuccess),
    ...config,
  });
}
