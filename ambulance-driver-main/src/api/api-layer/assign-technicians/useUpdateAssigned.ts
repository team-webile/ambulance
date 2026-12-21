import { AssignTechnicians, TechnicianStatus } from "@/utils/types";
import { UseMutationOptions, useMutation } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface UpdateAssignedDPayload {
  assignedStatus?: TechnicianStatus;
  assignedDate?: string;
  workingTime?: number;
  metaData?: {
    startTime?: number | null;
    endTime?: number | null;
    extraTime?: number;
  };
}

export interface AssignedDResponse {
  status: string;
  data: AssignTechnicians;
  message: string;
}

export const updateAssignedD = async (
  assignedId: string,
  body: UpdateAssignedDPayload
): Promise<AssignedDResponse> => {
  return axios
    .patch(`/api/v1/technicians/assign/${assignedId}`, body)
    .then((res) => res.data);
};

export type TAssignedData = Awaited<ReturnType<typeof updateAssignedD>>;

export type UseUpdateAssignedDOptions = {
  assignedId: string;
  config?: UseMutationOptions<TAssignedData, unknown, UpdateAssignedDPayload>;
};

export const useUpdateAssignedMutation = ({
  assignedId,
  config
}: UseUpdateAssignedDOptions) => {
  return useMutation<TAssignedData, unknown, UpdateAssignedDPayload>({
    mutationFn: (values) => updateAssignedD(assignedId, values),
    ...config
  });
};
