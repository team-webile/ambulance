import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';
const fetch = async (data, endPoint) => {
  return axios.put(endPoint, data).then(res => res.data);
};

export function usePutMethod({endpoint, config} = {}) {
  return useMutation({
    mutationFn: values => fetch(values, endpoint),
    ...config,
  });
}
