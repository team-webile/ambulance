import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

export const deleteFetch = async (endpoint, id) => {
  return axios.delete(`${endpoint + id}`).then(res => res?.data);
};

export const useDeleteMethod = ({endpoint, config}) => {
  return useMutation({
    mutationFn: values => deleteFetch(endpoint, values),
    ...config,
  });
};
