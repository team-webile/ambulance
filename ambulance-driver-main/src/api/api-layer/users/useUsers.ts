import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { Branches, UserBookings, UserRoleEnum, UsersUser } from "@/utils/types";

export type TUser = UsersUser & {
  branches?: Branches;
  userBookings?: UserBookings[];
  metaData?: { title: string; attachment: string };
};

export type TUsersData = {
  status: string;
  message: string;
  data: TUser[];
};

type QueryProps = { role?: UserRoleEnum | "U_B" };

const fetchUsers = async (query: QueryProps): Promise<TUsersData> => {
  const { role = "USER" } = query;

  return axios
    .get(`/api/v1/users`, {
      params: {
        role: role.toUpperCase()
      }
    })
    .then((res) => res.data);
};

type UseUsersOptions = {
  query?: QueryProps;
  config?: UseQueryOptions<TUsersData>;
};

export function useUsers({ query = {}, config }: UseUsersOptions = {}) {
  return useQuery({
    queryKey: ["users", query],
    queryFn: () => fetchUsers(query),
    ...config
  });
}
