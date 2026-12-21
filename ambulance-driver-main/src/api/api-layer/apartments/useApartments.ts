import { axios } from "@/libs/axios";
import { Apartment } from "@/utils/types";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

interface QueryProps {
  phone?: string;
}

export interface TResponseApartments {
  data: Apartment[];
  status: string;
  totalCount: number;
  message: string;
}

const fetchApartments = async (
  query: QueryProps
): Promise<TResponseApartments> => {
  return axios
    .get(`/api/v1/apartments`, {
      params: { ...query }
    })
    .then((res) => res.data);
};

type UseApartmentOptions = {
  query?: QueryProps;
  config?: UseQueryOptions<TResponseApartments>;
};

export function useApartments({
  query = {},
  config = {}
}: UseApartmentOptions) {
  return useQuery({
    queryKey: ["apartments", query],
    queryFn: () => fetchApartments(query),
    ...config
  });
}
