import { App } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { deleteCommentFn, getCommentsFn, postCommentFn, putCommentFn } from "./query";

export const useCommentsQuery = (analysisId?: number, enabled: boolean = true) => {

  const { data: comments, isLoading: loadingComments } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_COMMENTS, analysisId],
    queryFn: () => getCommentsFn(analysisId!),
    enabled: isDefined(analysisId) && enabled,
  });

  return { comments, loadingComments };
};

export const useCommentMutations = (analysisId?: number) => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const invalidate = () => queryClient.invalidateQueries({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_COMMENTS, analysisId],
  });

  const onError = (error: unknown) => notification.error({
    title: 'Could not save the comment',
    description: handleErrorMessage(error),
    placement: 'topRight',
  });

  const { mutate: addComment, isPending: isAddingComment } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_ANALYSIS_COMMENT],
    mutationFn: (comment: string) => postCommentFn(analysisId!, comment),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: editComment, isPending: isEditingComment } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_ANALYSIS_COMMENT],
    mutationFn: (variables: { commentId: number, comment: string }) =>
      putCommentFn(analysisId!, variables.commentId, variables.comment),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: removeComment, isPending: isRemovingComment } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_ANALYSIS_COMMENT],
    mutationFn: (commentId: number) => deleteCommentFn(analysisId!, commentId),
    onSuccess: invalidate,
    onError,
  });

  return {
    addComment,
    editComment,
    removeComment,
    isSavingComment: isAddingComment || isEditingComment || isRemovingComment,
  };
};
