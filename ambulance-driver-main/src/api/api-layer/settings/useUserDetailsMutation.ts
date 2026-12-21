import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { UpdateResponse } from "./usePasswordMutation";

export interface Payload {
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  companyName?: string;
  updatedById?: string;
  metaData?: {
    attachment: string;
  };
  userId: string;
}

export const updateUserDetails = async ({
  userId,
  ...body
}: Payload): Promise<UpdateResponse> => {
  return axios.patch(`/api/v1/users/${userId}`, body).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof updateUserDetails>>;

type UserDetailsMutationOptions = {
  config?: UseMutationOptions<TData, unknown, Payload>;
};

export const useUserDetailsMutation = ({
  config = {}
}: UserDetailsMutationOptions) => {
  return useMutation<TData, unknown, Payload>({
    mutationFn: (values) => updateUserDetails(values),
    ...config
  });
};
