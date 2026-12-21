import { UseMutationOptions, useMutation } from "@tanstack/react-query";
import { axios } from "@/libs/axios";

export interface UpdateAssignedPayload {
  bookingId: string;
  data: Array<{
    id: string;
    technicianId: string;
    assignedDate: Date;
    startTime: number;
    endTime: number;
  }>;
}

export interface UpdateAssignedResponse {
  status: string;
  data: null;
  message: string;
}

export async function updateAssignedTechnicians(
  body: UpdateAssignedPayload
): Promise<UpdateAssignedResponse> {
  return axios
    .patch(`/api/v1/technicians/assign/update-assigned-workers`, body)
    .then((res) => res?.data);
}

type TData = Awaited<ReturnType<typeof updateAssignedTechnicians>>;

type UseUpdateAssignedOptions = {
  config?: UseMutationOptions<TData, unknown, UpdateAssignedPayload>;
};

export const useUpdateAssignBulkMutation = ({
  config
}: UseUpdateAssignedOptions) => {
  return useMutation<TData, unknown, UpdateAssignedPayload>({
    mutationFn: (values) => updateAssignedTechnicians(values),
    ...config
  });
};
