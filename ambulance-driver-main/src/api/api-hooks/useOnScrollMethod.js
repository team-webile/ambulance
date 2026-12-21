import {useInfiniteQuery} from '@tanstack/react-query';
import {axios} from '../api-config/axios';

const fetchNextPage = async (endpoint, pageParam, query) => {
  const url = `${endpoint}`;
  const params = {
    ...query,
    pageSize: 10,
    pageIndex: pageParam,
  };
  const response = await axios.get(url, {params: params});
  return response?.data;
};
export function useOnScrollMethod({endpoint, query, key, config}) {
  return useInfiniteQuery({
    queryKey: [key],
    queryFn: ({pageParam}) => fetchNextPage(endpoint, pageParam, query),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => {
      if (lastPage?.data?.length === 0) return undefined;
      return pages.length + 1;
    },
    ...config,
  });
}
