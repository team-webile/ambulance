import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { Services } from "@/utils/types";

export type TServiceData = {
  status: string;
  message: string;
  data: Services & { metaData: { shortDescription: string } };
};

const fetchService = async (serviceId: string): Promise<TServiceData> => {
  return axios.get(`/api/v1/services/${serviceId}`).then((res) => res.data);
};

type ServiceOptions = {
  serviceId: string;
  config?: UseQueryOptions<TServiceData>;
};

export function useServiceById({ serviceId, config = {} }: ServiceOptions) {
  return useQuery({
    queryKey: ["branches", serviceId],
    queryFn: () => fetchService(serviceId),
    ...config
  });
}
