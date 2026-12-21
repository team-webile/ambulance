import { FieldStatusEnum } from "@/utils/types";
import { UseMutationOptions, useMutation } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { UserResponse } from "./useCreateUser";

export interface UpdateStatusPayload {
  status: FieldStatusEnum;
}

export const updateUserStatus = async (
  userId: string,
  body: UpdateStatusPayload
): Promise<UserResponse> => {
  return axios
    .patch(`/api/v1/users/${userId}/status`, body)
    .then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof updateUserStatus>>;

type UseUpdateUserStatusOptions = {
  userId: string;
  config?: UseMutationOptions<TData, unknown, UpdateStatusPayload>;
};

export const useUpdateUserStatusMutation = ({
  userId,
  config
}: UseUpdateUserStatusOptions) => {
  return useMutation<TData, unknown, UpdateStatusPayload>({
    mutationFn: (values) => updateUserStatus(userId, values),
    ...config
  });
};
