import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { TUserBookingsData } from "./useUserBookings";
import { BookingStatus } from "@/utils/types";

export type TQuery = {
  bookingStatus?: BookingStatus;
  branchId?: string;
  notAssigned?: boolean;
};

const fetchUserBookingsByBranchId = async (
  query: TQuery
): Promise<TUserBookingsData> => {
  return axios
    .get(`/api/v1/user/bookings`, {
      params: { ...query }
    })
    .then((res) => res.data);
};

type UseUserBookingsOptions = {
  config?: UseQueryOptions<TUserBookingsData>;
  query: TQuery;
};

export function useUserBookingsByBranchId({
  config,
  query
}: UseUserBookingsOptions) {
  return useQuery({
    queryKey: ["bookings", query],
    queryFn: () => fetchUserBookingsByBranchId(query),
    ...config
  });
}
