import {
  AssignTechnicians,
  BookingMeta,
  Branches,
  ChatMessages,
  ChatRooms,
  Services,
  UserBookings,
  UsersUser
} from "@/utils/types";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export type TUserBookingData = {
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

const fetchUserBooking = async (
  bookingId: string
): Promise<TUserBookingData> => {
  return axios
    .get(`/api/v1/user/bookings/${bookingId}`)
    .then((res) => res.data);
};

type UseUserBookingOptions = {
  bookingId: string;
  config?: UseQueryOptions<TUserBookingData>;
};

export function useBookingById({
  bookingId,
  config = {}
}: UseUserBookingOptions) {
  return useQuery({
    queryKey: ["bookings", bookingId],
    queryFn: () => fetchUserBooking(bookingId),
    ...config
  });
}
