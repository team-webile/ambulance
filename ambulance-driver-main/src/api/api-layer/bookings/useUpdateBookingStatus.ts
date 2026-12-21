import { BookingStatus, UserBookings } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface UpdateBookingPayload {
  bookingStatus: BookingStatus;
  metaData?: {};
  updatedById?: string;
}

export interface BookingStatusResponse {
  status: string;
  data: UserBookings;
  message: string;
}

export const updateUserBookingStatus = async (
  bookingId: string,
  body: UpdateBookingPayload
): Promise<BookingStatusResponse> => {
  return axios
    .patch(`/api/v1/user/bookings/${bookingId}/status`, body)
    .then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof updateUserBookingStatus>>;

type UseUpdateBookingOptions = {
  bookingId: string;
  config?: UseMutationOptions<TData, unknown, UpdateBookingPayload>;
};

export const useUpdateBookingStatusMutation = ({
  bookingId,
  config
}: UseUpdateBookingOptions) => {
  return useMutation<TData, unknown, UpdateBookingPayload>({
    mutationFn: (values) => updateUserBookingStatus(bookingId, values),
    ...config
  });
};
