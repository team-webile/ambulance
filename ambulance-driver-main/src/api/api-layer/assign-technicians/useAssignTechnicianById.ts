import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { TAssignedTechnician } from "./useAssignedByQuery";

export type AssignedTechnicianResponse = {
  status: string;
  message: string;
  data: TAssignedTechnician;
};

const fetchAssignedTechnician = async (
  assignedId: string
): Promise<AssignedTechnicianResponse> => {
  return axios
    .get(`/api/v1/technicians/assign/${assignedId}`)
    .then((res) => res.data);
};

type UseAssignedTechnicianOptions = {
  assignedId: string;
  config?: UseQueryOptions<AssignedTechnicianResponse>;
};

export function useAssignedTechnicianById({
  assignedId,
  config = {}
}: UseAssignedTechnicianOptions) {
  return useQuery({
    queryKey: ["technicians", assignedId],
    queryFn: () => fetchAssignedTechnician(assignedId),
    ...config
  });
}
