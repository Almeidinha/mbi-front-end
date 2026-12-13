"use client"

import { useQuery } from "@tanstack/react-query";
import AxiosClient from "@/services/axios";
import { PageResult } from "@/lib/types/PageResult";
import { BIUserDTO, BIUserGroupDTO } from "@/lib/types/User";
import { Connection } from "@/lib/types/Connection";

const getCatalogPage = async <T>(path: string, page: number, size: number): Promise<PageResult<T>> => {
  const response = await AxiosClient.get<PageResult<T>>(path, { params: { page, size } });
  return response.data;
};

export const useCatalogPage = <T>(queryKey: string, path: string, page: number, size: number) => {
  return useQuery({
    queryKey: [queryKey, page, size],
    queryFn: () => getCatalogPage<T>(path, page, size),
    placeholderData: (previous) => previous,
  });
};

// Query keys for the paginated catalog endpoints (also used for invalidation).
export const CatalogKeys = {
  USER: "CATALOG_USER_PAGE",
  GROUP: "CATALOG_GROUP_PAGE",
  CONNECTION: "CATALOG_CONNECTION_PAGE",
} as const;

// Typed convenience hooks over the paginated catalog endpoints (GET /api/v1/*/page).
export const useUserPageQuery = (page: number, size: number) =>
  useCatalogPage<BIUserDTO>(CatalogKeys.USER, "/user/page", page, size);

export const useGroupPageQuery = (page: number, size: number) =>
  useCatalogPage<BIUserGroupDTO>(CatalogKeys.GROUP, "/group/page", page, size);

export const useConnectionPageQuery = (page: number, size: number) =>
  useCatalogPage<Connection>(CatalogKeys.CONNECTION, "/connection/page", page, size);
