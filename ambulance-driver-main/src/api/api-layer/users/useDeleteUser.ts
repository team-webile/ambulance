import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { UserResponse } from "./useCreateUser";

export const deleteUser = async (userId: string): Promise<UserResponse> => {
  return axios.delete(`/api/v1/users/${userId}`).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof deleteUser>>;

type UseDeleteUserOptions = {
  userId: string;
  config?: UseMutationOptions<TData, unknown>;
};

export const useDeleteUserMutation = ({
  userId,
  config
}: UseDeleteUserOptions) => {
  return useMutation<TData, unknown>({
    mutationFn: () => deleteUser(userId),
    ...config
  });
};
