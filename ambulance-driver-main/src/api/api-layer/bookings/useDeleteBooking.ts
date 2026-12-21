import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export const deleteBooking = async (bookingId: string) => {
  return axios
    .delete(`/api/v1/user/bookings/${bookingId}`)
    .then((res) => res?.data);
};

type TData = Awaited<ReturnType<typeof deleteBooking>>;

type UseDeleteBookingOptions = {
  bookingId: string;
  config?: UseMutationOptions<TData, unknown>;
};

export const useDeleteBookingMutation = ({
  bookingId,
  config
}: UseDeleteBookingOptions) => {
  return useMutation<TData, unknown>({
    mutationFn: () => deleteBooking(bookingId),
    ...config
  });
};
