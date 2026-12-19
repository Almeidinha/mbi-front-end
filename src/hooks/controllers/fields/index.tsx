import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getFieldByIdFn, getFieldListFn, patchFieldFn, postFieldFn, putFieldFn, putFieldsFn } from "./query";
import { BIAnalysisFieldDTO, BIAnalysisFieldPatchDTO } from "@/lib/types/Filter";
import { isDefined } from "@/lib/helpers/safe-navigation";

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

// Compact field list for an indicator (list endpoint, 9 properties per field).
export const useFieldListQuery = (indicatorId?: number) => {

  const { data: fields, isLoading: loadingFields, isError } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_FIELD_LIST, indicatorId],
    queryFn: () => getFieldListFn(indicatorId!),
    enabled: isDefined(indicatorId),
  });

  return {
    fields,
    loadingFields,
    isError,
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

  const { mutate: patchField, isPending: isPatchingField } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_FIELD],
    mutationFn: (variables: {patch: BIAnalysisFieldPatchDTO, onSuccess?: () => void}) => patchFieldFn(variables.patch),
    onSuccess: (_, variables) => {
      variables.onSuccess?.();
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: createField, isPending: isCreatingField } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_FIELD],
    mutationFn: (variables: {field: Partial<BIAnalysisFieldDTO>, onSuccess?: () => void}) => postFieldFn(variables.field),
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
    isEditingFields,
    patchField,
    isPatchingField,
    createField,
    isCreatingField,
  }

}
