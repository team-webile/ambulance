import { BookingMeta, BookingStatus, UserBookings } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface BookingPayload {
  bookingId: string;
  branchId?: string;
  bookingStatus?: BookingStatus;
  bookingdate?: Date;
  services?: any[];
  maxTechnicians?: number;
  maxHours?: number;
  deliveryLocation?: string;
  metaData?: BookingMeta;
  updatedById?: string;
  startTime?: Date;
  endTime?: Date;
}

export interface UpdateBookingResponse {
  status: string;
  data: UserBookings;
  message: string;
}

export const updateUserBooking = async (
  body: BookingPayload
): Promise<UpdateBookingResponse> => {
  const { bookingId, ...rest } = body;

  return axios
    .patch(`/api/v1/user/bookings/${bookingId}`, rest)
    .then((res) => res?.data);
};

type TData = Awaited<ReturnType<typeof updateUserBooking>>;

type UseUpdateBookingOptions = {
  config?: UseMutationOptions<TData, unknown, BookingPayload>;
};

export const useUpdateBookingMutation = ({
  config
}: UseUpdateBookingOptions) => {
  return useMutation<TData, unknown, BookingPayload>({
    mutationFn: (values) => updateUserBooking(values),
    ...config
  });
};
