import {useInfiniteQuery} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetchNextPage = async (endpoint, pageParam) => {
  const url = `${endpoint}&page=${pageParam}`;
  const response = await axios.get(url);

  return response?.data;
};
export function useOnScrollMethod({endpoint, key, config}) {
  return useInfiniteQuery({
    queryKey: [key],
    queryFn: ({pageParam}) => fetchNextPage(endpoint, pageParam),
    initialPageParam: 1,
    getNextPageParam: lastPage => {
      if (lastPage.data.current_page < lastPage.data.last_page) {
        return lastPage.data.current_page + 1;
      }
      return undefined;
    },
    ...config,
  });
}
