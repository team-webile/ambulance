import {useMutation} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetch = async (data, endPoint) => {
  const image = {
    uri: data.uri,
    type: data.type,
    name: data.name || data?.fileName,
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

export function useUploadImage({endpoint, config} = {}) {
  return useMutation({
    mutationFn: values => fetch(values, endpoint),
    ...config,
  });
}
