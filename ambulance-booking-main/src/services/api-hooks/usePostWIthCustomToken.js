import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async (data, endPoint, token) => {
  return axios
    .post(endPoint, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        // Add other headers if needed
      },
    })
    .then(res => {
      return res.data;
    });
};

export function usePostWithCustomToken({endpoint, token, config} = {}) {
  return useMutation({
    mutationFn: values => fetch(values, endpoint, token),
    ...config,
  });
}
