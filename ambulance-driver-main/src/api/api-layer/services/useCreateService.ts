import { Services } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface CreateServicePayload {
  name: string;
  description: string;
  price: number;
  requiredTime: string;
  metaData: {};
  createdById: string;
}

export interface CreateServiceResponse {
  status: string;
  data: Services;
  message: string;
}

export const createService = async (
  body: CreateServicePayload
): Promise<CreateServiceResponse> => {
  return axios.post("/api/v1/services", body).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof createService>>;

type UseCreateBranchOptions = {
  config?: UseMutationOptions<TData, unknown, CreateServicePayload>;
};

export const useCreateServiceMutation = ({
  config
}: UseCreateBranchOptions = {}) => {
  return useMutation<TData, unknown, CreateServicePayload>({
    mutationFn: (values) => createService(values),
    ...config
  });
};
