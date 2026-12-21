import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async (data, endPoint) => {
  const image = {
    uri: data,
    type: 'image/jpg',
    name: 'upload.jpg',
  };

  var payload = new FormData();
  payload.append('image', image);
  const res = await axios.post(endPoint, payload, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
};

export function useUploadFiles({endpoint, config} = {}) {
  return useMutation({
    mutationFn: values => fetch(values, endpoint),
    ...config,
  });
}
