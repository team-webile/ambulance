import {useQuery} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async endpoint => {
  return axios.get(endpoint).then(res => {
    return res.data;
  });
};

export function useGetMethodByParams({endpoint, key, config}) {
  return useQuery({
    queryKey: [...key],
    queryFn: () => fetch(endpoint + '?id=' + key[1]),
    refetchOnWindowFocus: false,
    ...config,
  });
}
