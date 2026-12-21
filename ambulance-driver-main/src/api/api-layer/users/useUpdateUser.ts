import { UsersUser, UserRoleEnum } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface UpdateUserPayload {
  email: string;
  phone: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: UserRoleEnum;
  dateOfBirth?: Date;
  address?: string;
  metaData?: {};
  updatedById?: string;
  branchId?: string;
  companyName?: string;
}

export interface CreateUserResponse {
  status: string;
  data: UsersUser;
  message: string;
}

export const updateUser = async (
  userId: string,
  body: UpdateUserPayload
): Promise<CreateUserResponse> => {
  return axios.patch(`/api/v1/users/${userId}`, body).then((res) => res?.data);
};

type TData = Awaited<ReturnType<typeof updateUser>>;

type UseUpdateUserOptions = {
  userId: string;
  config?: UseMutationOptions<TData, unknown, UpdateUserPayload>;
};

export const useUpdateUserMutation = ({
  userId,
  config
}: UseUpdateUserOptions) => {
  return useMutation<TData, unknown, UpdateUserPayload>({
    mutationFn: (values) => updateUser(userId, values),
    ...config
  });
};
