import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';
const fetch = async (data, endPoint) => {
  return axios.patch(endPoint, data).then(res => {
    return res.data;
  });
};

export function usePatchMethod({endpoint, config} = {}) {
  return useMutation({
    mutationFn: values => fetch(values, endpoint),
    ...config,
  });
}
