import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface LoginPayload {
  email: string;
  password: string;
}

export const login = async (
  body: LoginPayload
): Promise<{ accessToken: string; refreshToken: string }> => {
  return axios.post("/api/v1/auth/login", body).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof login>>;

type UseLoginMutationOptions = {
  config?: UseMutationOptions<TData, unknown, LoginPayload>;
};

export const useLoginMutation = ({ config }: UseLoginMutationOptions = {}) => {
  return useMutation<TData, unknown, LoginPayload>({
    mutationFn: (values) => login(values),
    ...config
  });
};
