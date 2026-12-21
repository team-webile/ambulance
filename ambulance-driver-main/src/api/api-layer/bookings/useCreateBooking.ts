import { BookingMeta, BookingStatus, UserBookings } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface CreateBookingPayload {
  apartmentId?: string;
  branchId: string;
  userId?: string;
  bookingStatus: BookingStatus;
  bookingdate: Date;
  services: any[];
  deliveryLocation: string;
  maxTechnicians: number;
  maxHours: number;
  metaData?: BookingMeta;
}

export interface BookingResponse {
  status: string;
  data: UserBookings;
  message: string;
}

export const createUserBooking = async (
  body: CreateBookingPayload
): Promise<BookingResponse> => {
  return axios.post("/api/v1/user/bookings", body).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof createUserBooking>>;

type UseCreateBookingOptions = {
  config?: UseMutationOptions<TData, unknown, CreateBookingPayload>;
};

export const useCreateBookingMutation = ({
  config
}: UseCreateBookingOptions = {}) => {
  return useMutation<TData, unknown, CreateBookingPayload>({
    mutationFn: (values) => createUserBooking(values),
    ...config
  });
};
