"use client";

import { MessageType, getMessageIcon } from "@/lib/helpers/alerts";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { ConfigProvider, Modal, notification } from "antd";
import theme from "@/lib/themeConfig";
import { SessionProvider, signOut } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import { clearStore } from "@/lib/helpers/localStorageUtils";
import { isAxiosError } from "axios";

type Props = {
  children?: React.ReactNode;
};

const MAX_RETRIES = 6;
const HTTP_STATUS_TO_NOT_RETRY = [400, 401, 403, 404];

export const NextAuthProvider = ({ children }: Props) => {
  return <SessionProvider>{children}</SessionProvider>;
};

export const AntdConfigProvider = ({ children }: Props) => {
  return <ConfigProvider theme={theme}>{children}</ConfigProvider>
};

export const QueryClientWrapperProvider = ({ children }: Props) => {

  const [api, apiContext] = notification.useNotification();
  const [modal, modalContext] = Modal.useModal();

  const queryClientConfig = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        staleTime: 60 * 1000,
        retry: (failureCount, error) => {
          if (failureCount > MAX_RETRIES) {
            return false
          }
          if (isAxiosError(error)) {
            const errorMessage = handleErrorMessage(error);
            if (HTTP_STATUS_TO_NOT_RETRY.includes(error.response?.status ?? 0) || errorMessage.includes('JWT expired')) {
              return false
            }
          }
          return true;
        },
      },
      mutations: {
        onSuccess: () => {
          api.info({
            message: "Success",
            icon: getMessageIcon(MessageType.SUCCESS),
            placement: 'topRight',
            role: 'alert'
          });
        }
      },
    },
  });

  return <QueryClientProvider client={queryClientConfig}>
    {apiContext}
    {modalContext}
    {children}
  </QueryClientProvider>
};
