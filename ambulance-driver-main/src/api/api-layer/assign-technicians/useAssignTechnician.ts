import { UseMutationOptions, useMutation } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface AssignTechnicianPayload {
  bookingId: string;
  comment: string;
  data: Array<{
    technicianId: string;
    startTime: number;
    assignedDate: Date;
    endTime: number;
  }>;
}

export interface CreateTechResponse {
  status: string;
  data: null;
  message: string;
}

export const assignTechnician = async (
  body: AssignTechnicianPayload
): Promise<CreateTechResponse> => {
  return axios.post("/api/v1/technicians/assign", body).then((res) => res.data);
};

type TData = Awaited<ReturnType<typeof assignTechnician>>;

type UseAssignTechnicianOptions = {
  config?: UseMutationOptions<TData, unknown, AssignTechnicianPayload>;
};

export const useAssignTechnicianMutation = ({
  config
}: UseAssignTechnicianOptions = {}) => {
  return useMutation<TData, unknown, AssignTechnicianPayload>({
    mutationFn: (values) => assignTechnician(values),
    ...config
  });
};
