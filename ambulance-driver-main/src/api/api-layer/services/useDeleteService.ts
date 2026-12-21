import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export const deleteService = async (serviceId: string) => {
  return axios.delete(`/api/v1/services/${serviceId}`).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof deleteService>>;

type UseDeleteServiceOptions = {
  serviceId: string;
  config?: UseMutationOptions<TData, unknown>;
};

export const useDeleteServiceMutation = ({
  serviceId,
  config
}: UseDeleteServiceOptions) => {
  return useMutation<TData, unknown>({
    mutationFn: () => deleteService(serviceId),
    ...config
  });
};
