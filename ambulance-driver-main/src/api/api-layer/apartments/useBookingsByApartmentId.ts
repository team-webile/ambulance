import { axios } from "@/libs/axios";
import { Apartment, BookingMeta, UserBookings } from "@/utils/types";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

export type TApartmentBooking = {
  bookings: UserBookings & {
    services: { id: string; name: string; price: string }[];
    metaData: BookingMeta;
  };
  bookingId: string;
  apartments: Apartment;
  apartmentId: string;
};

export type TApartmentBookingResponse = {
  status: string;
  message: string;
  totalCount: number;
  data: TApartmentBooking[];
};

type QueryProps = {
  notAssigned?: boolean;
};

const fetchBookings = async (
  query: QueryProps,
  apartmentId: string
): Promise<TApartmentBookingResponse> => {
  return axios
    .get(`/api/v1/apartments/${apartmentId}/bookings`, { params: { ...query } })
    .then((res) => res.data);
};

type UseBookingsByApartmentIdOptions = {
  apartmentId: string;
  query?: QueryProps;
  config?: UseQueryOptions<TApartmentBookingResponse>;
};

export function useBookingsByApartmentId({
  query,
  apartmentId,
  config = {}
}: UseBookingsByApartmentIdOptions) {
  return useQuery({
    queryKey: ["apartments_bookings", apartmentId, query],
    queryFn: () => fetchBookings(query, apartmentId),
    ...config
  });
}
