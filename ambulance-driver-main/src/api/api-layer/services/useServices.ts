import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { Services } from "@/utils/types";

export type TServicesData = {
  status: string;
  message: string;
  data: Array<Services & { metaData: { shortDescription: string } }>;
};

const fetchServices = async (): Promise<TServicesData> => {
  return axios.get(`/api/v1/services`).then((res) => res.data);
};

type UseSevicessOptions = {
  config?: UseQueryOptions<TServicesData>;
};

export function useServices({ config }: UseSevicessOptions = {}) {
  return useQuery({
    queryKey: ["services"],
    queryFn: () => fetchServices(),
    ...config
  });
}
