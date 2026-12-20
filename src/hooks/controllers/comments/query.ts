import { CommentDTO } from "@/lib/types/Analysis";
import AxiosClient from "@/services/axios";

export const getCommentsFn = async (analysisId: number) => {
  const response = await AxiosClient.get<CommentDTO[]>(`/analysis/${analysisId}/comments`);
  return response.data;
};

export const postCommentFn = async (analysisId: number, comment: string) => {
  const response = await AxiosClient.post<CommentDTO>(`/analysis/${analysisId}/comments`, { comment });
  return response.data;
};

export const putCommentFn = async (analysisId: number, commentId: number, comment: string) => {
  const response = await AxiosClient.put<CommentDTO>(`/analysis/${analysisId}/comments/${commentId}`, { comment });
  return response.data;
};

export const deleteCommentFn = async (analysisId: number, commentId: number) => {
  await AxiosClient.delete(`/analysis/${analysisId}/comments/${commentId}`);
};
