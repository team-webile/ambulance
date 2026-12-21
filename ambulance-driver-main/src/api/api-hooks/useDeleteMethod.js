import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

export const deleteFetch = async endpoint => {
  return axios.delete(`${endpoint}`).then(res => res?.data);
};

export const useDeleteMethod = ({endpoint, config}) => {
  return useMutation({
    mutationFn: values => deleteFetch(endpoint, values),
    ...config,
  });
};
