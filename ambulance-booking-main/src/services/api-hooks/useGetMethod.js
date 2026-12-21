import {useQuery} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async endpoint => {
  return axios.get(endpoint).then(res => res.data);
};

export function useGetMethod({endpoint, key, config}) {
  return useQuery({
    queryKey: [key],
    queryFn: () => fetch(endpoint),
    refetchOnWindowFocus: false,
    ...config,
  });
}
