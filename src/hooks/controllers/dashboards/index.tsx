import { App } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardDTO, DashboardItemDTO, DashboardPermissionsDTO } from "@/lib/types/Analysis";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import {
  deleteDashboardFn,
  getDashboardFn,
  getDashboardPermissionsFn,
  getDashboardsFn,
  postDashboardFn,
  putDashboardFn,
  putDashboardItemsFn,
  putDashboardPermissionsFn,
} from "./query";

export const useDashboardsQuery = () => {
  const { data: dashboards, isLoading: loadingDashboards } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_DASHBOARDS],
    queryFn: getDashboardsFn,
  });
  return { dashboards, loadingDashboards };
};

export const useDashboardQuery = (id?: number) => {
  const { data: dashboard, isLoading: loadingDashboard } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_DASHBOARDS, id],
    queryFn: () => getDashboardFn(id!),
    enabled: isDefined(id),
  });
  return { dashboard, loadingDashboard };
};

export const useDashboardPermissionsQuery = (id?: number, enabled: boolean = true) => {
  const { data: permissions, isLoading: loadingPermissions } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_DASHBOARD_PERMISSIONS, id],
    queryFn: () => getDashboardPermissionsFn(id!),
    enabled: isDefined(id) && enabled,
  });
  return { permissions, loadingPermissions };
};

export const useDashboardPermissionsMutations = (id?: number) => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutate: savePermissions, isPending: isSavingPermissions } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_DASHBOARD_PERMISSIONS],
    mutationFn: (permissions: DashboardPermissionsDTO) => putDashboardPermissionsFn(id!, permissions),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_DASHBOARD_PERMISSIONS, id] }),
    onError: (error) => notification.error({
      title: 'Could not save the permissions',
      description: handleErrorMessage(error),
      placement: 'topRight',
    }),
  });

  return { savePermissions, isSavingPermissions };
};

export const useDashboardMutations = (id?: number) => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_DASHBOARDS] });

  const onError = (error: unknown) => notification.error({
    title: 'Could not save the dashboard',
    description: handleErrorMessage(error),
    placement: 'topRight',
  });

  const { mutate: createDashboard, isPending: isCreatingDashboard } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_DASHBOARD],
    mutationFn: (dashboard: DashboardDTO) => postDashboardFn(dashboard),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: renameDashboard, isPending: isRenamingDashboard } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_DASHBOARD],
    mutationFn: (variables: { id: number, dashboard: DashboardDTO }) => putDashboardFn(variables.id, variables.dashboard),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: saveItems, isPending: isSavingItems } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_DASHBOARD],
    mutationFn: (items: DashboardItemDTO[]) => putDashboardItemsFn(id!, items),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: removeDashboard, isPending: isRemovingDashboard } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_DASHBOARD],
    mutationFn: (dashboardId: number) => deleteDashboardFn(dashboardId),
    onSuccess: invalidate,
    onError,
  });

  return {
    createDashboard,
    renameDashboard,
    saveItems,
    removeDashboard,
    isSavingDashboard: isCreatingDashboard || isRenamingDashboard || isSavingItems || isRemovingDashboard,
  };
};
