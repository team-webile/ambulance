import { UserRoleEnum, UsersUser } from "@/utils/types";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface CreateUserPayload {
  email: string;
  phone: string;
  password?: string | number;
  firstName?: string;
  lastName?: string;
  role?: UserRoleEnum;
  dateOfBirth?: Date;
  address?: string;
  metaData?: {};
  createdById?: string;
  branchId?: string;
  companyName: string;
}

export interface UserResponse {
  status: string;
  data: UsersUser;
  message: string;
}

export const createUser = async (
  body: CreateUserPayload
): Promise<UserResponse> => {
  return axios.post("/api/v1/users", body).then((res) => res?.data);
};

type TData = Awaited<ReturnType<typeof createUser>>;

type UseCreateUserOptions = {
  config?: UseMutationOptions<TData, unknown, CreateUserPayload>;
};

export const useCreateUserMutation = ({
  config
}: UseCreateUserOptions = {}) => {
  return useMutation<TData, unknown, CreateUserPayload>({
    mutationFn: (values) => createUser(values),
    ...config
  });
};
