"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import AxiosClient from "@/services/axios";
import { HomeCard } from "@/lib/types/Home";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";

const HOME_LAYOUT_KEY = "FETCH_HOME_LAYOUT";

const getHomeLayoutFn = async (): Promise<HomeCard[] | null> => {
  const response = await AxiosClient.get<{ layout: string }>("/home/layout");
  const layout = response.data?.layout;
  return layout ? (JSON.parse(layout) as HomeCard[]) : null;
};

const saveHomeLayoutFn = async (cards: HomeCard[]) => {
  await AxiosClient.put("/home/layout", { layout: JSON.stringify(cards) });
};

export const useHomeLayoutQuery = () => {
  const { data, isLoading } = useQuery({
    queryKey: [HOME_LAYOUT_KEY],
    queryFn: getHomeLayoutFn,
  });
  return { layout: data, loadingLayout: isLoading };
};

export const useSaveHomeLayout = () => {
  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutateAsync: saveLayout, isPending: savingLayout } = useMutation({
    mutationFn: saveHomeLayoutFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HOME_LAYOUT_KEY] }),
    onError: (error) => notification.error({
      title: "Error",
      description: handleErrorMessage(error),
      placement: "topRight",
    }),
  });

  return { saveLayout, savingLayout };
};
