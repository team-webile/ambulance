import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { axios } from "@/libs/axios";
import { TServiceData } from "./useServiceById";

const fetchServiceBySlug = async (slug: string): Promise<TServiceData> => {
  return axios.get(`/api/v1/services/slug/${slug}`).then((res) => res.data);
};

type BranchOptions = {
  slug: string;
  config?: UseQueryOptions<TServiceData>;
};

export function useServiceBySlug({ slug, config = {} }: BranchOptions) {
  return useQuery({
    queryKey: ["services", slug],
    queryFn: () => fetchServiceBySlug(slug),
    ...config
  });
}
