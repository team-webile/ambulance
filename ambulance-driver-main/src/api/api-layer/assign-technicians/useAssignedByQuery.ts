import {
  AssignTechnicians,
  BookingMeta,
  Branches,
  ChatRooms,
  Services,
  UserBookings,
  UsersUser
} from "@/utils/types";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { TUser } from "../users";

export type TAssignedTechnician = AssignTechnicians & {
  metaData: {
    startTime: string | null;
    endTime: string | null;
    extraTime: string;
  };

  bookings: UserBookings & {
    metaData: BookingMeta;
    services: Services[];
    chatRooms: ChatRooms[];
    branches: Branches;
    user: TUser;
  };
  technicians: UsersUser;
};

export type AssignedResponse = {
  status: string;
  message: string;
  data: TAssignedTechnician[];
};

type TQuery = {
  technicianId?: string;
  airbnb?: boolean;
  apartmentId?: string;
};

const fetchTechnician = async (query?: TQuery): Promise<AssignedResponse> => {
  return axios
    .get(`/api/v1/technicians/assign`, { params: { ...query } })
    .then((res) => res.data);
};

type TechnicianOptions = {
  query?: TQuery;
  config?: UseQueryOptions<AssignedResponse>;
};

export function useAssignedByQuery({ query, config }: TechnicianOptions) {
  return useQuery({
    queryKey: ["technicians", query],
    queryFn: () => fetchTechnician(query),
    ...config
  });
}
