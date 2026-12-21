import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export const deleteApartment = async (apartmentId: string) => {
  return axios
    .delete(`/api/v1/apartments/${apartmentId}`)
    .then((res) => res?.data);
};

type TData = Awaited<ReturnType<typeof deleteApartment>>;

type UseDeleteApartmentOptions = {
  apartmentId: string;
  config?: UseMutationOptions<TData, unknown>;
};

export const useDeleteApartmentMutation = ({
  apartmentId,
  config
}: UseDeleteApartmentOptions) => {
  return useMutation<TData, unknown>({
    mutationFn: () => deleteApartment(apartmentId),
    ...config
  });
};
