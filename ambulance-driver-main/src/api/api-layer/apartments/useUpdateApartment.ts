import { axios } from "@/libs/axios";
import { Apartment } from "@/utils/types";
import { UseMutationOptions, useMutation } from "@tanstack/react-query";

export interface TApartmentUpdatePayload {
  apartmentId: string;
  name: string;
  phone: string;
  address: string;
  comment: string;
  metaData?: object;
}

export interface TApartmentUpdateResponse {
  status: string;
  data: Apartment;
  message: string;
}

export const updateApartment = async (
  body: TApartmentUpdatePayload
): Promise<TApartmentUpdateResponse> => {
  const { apartmentId, ...rest } = body;

  return axios
    .patch(`/api/v1/apartments/${apartmentId}`, rest)
    .then((res) => res?.data);
};

type TData = Awaited<ReturnType<typeof updateApartment>>;

type UseUpdateApartmentOptions = {
  config?: UseMutationOptions<TData, unknown, TApartmentUpdatePayload>;
};

export const useUpdateApartmentMutation = ({
  config
}: UseUpdateApartmentOptions) => {
  return useMutation<TData, unknown, TApartmentUpdatePayload>({
    mutationFn: (values) => updateApartment(values),
    ...config
  });
};
