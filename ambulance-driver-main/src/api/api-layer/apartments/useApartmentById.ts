import { axios } from "@/libs/axios";
import { Apartment } from "@/utils/types";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

export type TApartmentResponse = {
  status: string;
  message: string;
  data: Apartment;
};

const fetchApartment = async (
  apartmentId: string
): Promise<TApartmentResponse> => {
  return axios.get(`/api/v1/apartments/${apartmentId}`).then((res) => res.data);
};

type UseUserBookingOptions = {
  apartmentId: string;
  config?: UseQueryOptions<TApartmentResponse>;
};

export function useApartmentById({
  apartmentId,
  config = {}
}: UseUserBookingOptions) {
  return useQuery({
    queryKey: ["apartments", apartmentId],
    queryFn: () => fetchApartment(apartmentId),
    ...config
  });
}
