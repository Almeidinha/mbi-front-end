import { isDefined } from "@/lib/helpers/safe-navigation";
import  AxiosClient  from "@/services/axios";
import { useQuery } from "@tanstack/react-query";


export const getTestFn = async (id: string) => {
  const response = await AxiosClient.get<string>(`/analysis/${id}/html`);
  return response.data;
};

export const useTestDataQuery = (props: {id?: string}) => {

  const { isLoading: loadingTestData, isError, data: testData, refetch: reloadTestData } = useQuery({
    queryKey: ["TESTE_QUERY"],
    queryFn: () => getTestFn(props.id!),
    enabled: false
  });

  return {
    testData,
    reloadTestData,
    loadingTestData,
    isError
  }

}
