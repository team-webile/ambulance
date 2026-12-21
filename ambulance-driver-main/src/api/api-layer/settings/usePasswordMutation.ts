import { UsersUser } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface UpdatePasswordPayload {
  oldPassword: string;
  password: string;
  userId: string;
}

export interface UpdateResponse {
  status: string;
  message: string;
  data: UsersUser;
}

export const updatePassword = async ({
  userId,
  ...body
}: UpdatePasswordPayload): Promise<UpdateResponse> => {
  return axios
    .patch(`/api/v1/users/${userId}/password`, body)
    .then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof updatePassword>>;

type UsePasswordMutationOptions = {
  config?: UseMutationOptions<TData, unknown, UpdatePasswordPayload>;
};

export const usePasswordMutation = ({
  config = {}
}: UsePasswordMutationOptions) => {
  return useMutation<TData, unknown, UpdatePasswordPayload>({
    mutationFn: (values) => updatePassword(values),
    ...config
  });
};
