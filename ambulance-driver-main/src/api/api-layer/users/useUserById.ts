import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { TUser } from "./useUsers";

export type TUserData = {
  status: string;
  message: string;
  data: TUser;
};

const fetchUser = async (userId: string): Promise<TUserData> => {
  return axios.get(`/api/v1/users/${userId}`).then((res) => res.data);
};

type UserOptions = {
  userId: string;
  config?: UseQueryOptions<TUserData>;
};

export function useUserById({ userId, config = {} }: UserOptions) {
  return useQuery({
    queryKey: ["users", userId],
    queryFn: () => fetchUser(userId),
    ...config
  });
}
