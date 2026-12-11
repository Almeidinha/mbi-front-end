import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getFieldByIdFn, putFieldFn, putFieldsFn } from "./query";
import { BIAnalysisFieldDTO } from "@/lib/types/Filter";

export const useFieldsQuery = (props: {indicatorId: number, fieldId: number}) => {

  const {data: field, isLoading: loadingField} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_FIELD, props.fieldId],
    queryFn: () => getFieldByIdFn(props.indicatorId, props.fieldId),
  });

  return {
    field,
    loadingField,
  }
}

export const useFieldsMutation = () => {

  const queryClient = useQueryClient();

  const { mutate: editField, isPending: isEditingField } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_FIELD],
    mutationFn: (variables: {field: BIAnalysisFieldDTO, onSuccess?: () => void}) => putFieldFn(variables.field),
    onSuccess: (_, variables) => {
      variables.onSuccess?.();
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: editFields, isPending: isEditingFields } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_FIELD],
    mutationFn: (variables: {fields: BIAnalysisFieldDTO[], onSuccess?: () => void}) => putFieldsFn(variables.fields),
    onSuccess: (_, variables) => {
      variables.onSuccess?.();
    },
    onError: (error) => {
      // handle error
    },
  });

  return {
    editField,
    isEditingField,
    editFields,
    isEditingFields
  }

}
