import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async (data, endPoint) => {
  return axios.post(endPoint, data).then(res => {
    return res.data;
  });
};

export function usePostMethod({endpoint, config} = {}) {
  return useMutation({
    mutationFn: values => fetch(values, endpoint),
    ...config,
  });
}
