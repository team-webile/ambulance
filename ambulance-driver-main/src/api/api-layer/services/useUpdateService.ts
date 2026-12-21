import { Services } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface ServiceUploadPayload {
  name: string;
  description: string;
  price: number;
  requiredTime: string;
  metaData: {};
  updatedById: string;
}

export interface ServiceResponse {
  status: string;
  data: Services;
  message: string;
}

export const updateService = async (
  serviceId: string,
  body: ServiceUploadPayload
): Promise<ServiceResponse> => {
  return axios
    .patch(`/api/v1/services/${serviceId}`, body)
    .then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof updateService>>;

type UseUpdateServiceOptions = {
  serviceId: string;
  config?: UseMutationOptions<TData, unknown, ServiceUploadPayload>;
};

export const useUpdateServiceMutation = ({
  serviceId,
  config
}: UseUpdateServiceOptions) => {
  return useMutation<TData, unknown, ServiceUploadPayload>({
    mutationFn: (values) => updateService(serviceId, values),
    ...config
  });
};
