import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import {
  AssignTechnicians,
  BookingMeta,
  BookingStatus,
  Branches,
  ChatMessages,
  ChatRooms,
  Services,
  UserBookings,
  UsersUser
} from "@/utils/types";

export type TUserBooking = {
  status: string;
  message: string;
  data: UserBookings & {
    deliveryLocation: string;
    user: UsersUser & { metaData?: { title: string; attachment: string } };
    branches: Branches;
    chatRooms: Array<ChatRooms & { messages: ChatMessages[] }>;
    services: Services[];
    workerTickets: any[];
    assignTechnicians: Array<AssignTechnicians & { technicians: UsersUser }>;
    metaData: BookingMeta;
  };
};

export type TUserBookingsData = {
  status: string;
  message: string;
  data: TUserBooking["data"][];
};

interface QueryProps {
  bookingStatus?: BookingStatus;
  userId?: string;
  notAssigned?: boolean;
}

const fetchUserBookings = async (
  query: QueryProps
): Promise<TUserBookingsData> => {
  return axios
    .get(`/api/v1/user/bookings`, {
      params: { ...query }
    })
    .then((res) => res.data);
};

type UseUserBookingsOptions = {
  query?: QueryProps;
  config?: UseQueryOptions<TUserBookingsData>;
};

export function useUserBookings({
  query = {},
  config = {}
}: UseUserBookingsOptions) {
  return useQuery({
    queryKey: ["bookings", query],
    queryFn: () => fetchUserBookings(query),
    ...config
  });
}
