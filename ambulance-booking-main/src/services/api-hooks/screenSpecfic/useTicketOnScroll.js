import {useInfiniteQuery} from '@tanstack/react-query';
import {axios} from '~/services/api-config/axios';

export function useTicketOnScroll({endpoint, method, config}) {
  const fetchNextPage = async pageParam => {
    const url = `${endpoint}?page=${pageParam}`;
    const response = await axios.get(url);
    return response.data;
  };

  return useInfiniteQuery({
    queryKey: [method],
    queryFn: ({pageParam = 1}) => fetchNextPage(pageParam),
    retry: false,
    getNextPageParam: lastPage => {
      if (
        method === 'upcoming' &&
        lastPage.data?.upcoming.current_page <
          lastPage.data?.upcoming?.last_page
      ) {
        return lastPage.data?.upcoming.current_page + 1;
      } else if (
        method === 'past' &&
        lastPage.data?.past.current_page < lastPage.data?.past?.last_page
      ) {
        return lastPage.data?.past.current_page + 1;
      }
      return undefined;
    },
    refetchOnWindowFocus: false,
    ...config,
  });
}
