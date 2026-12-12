"use client"

import React, { useEffect } from "react";
import AppHeader from "./app-header";
import { AppSideMenu } from "./app-side-menu";
import { MainLayout } from "./main-layout";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { 
  AntdConfigProvider, 
  NextAuthProvider, 
  QueryClientWrapperProvider 
} from "@/app/providers";
import { useSession } from "next-auth/react";
import { useUserSessionQuery } from "@/hooks/controllers/user";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { useCurrentUserStore } from "@/lib/store/currentUserStore";

const AppLayout: React.FC<{children?: React.ReactNode}> = ({ children }) => {

  const { data: session } = useSession();
  const setUser = useCurrentUserStore((state) => state.setUser);
  const email = session?.user?.email ?? undefined;

  const {
    reloadUsers,
  } =  useUserSessionQuery(email)

  useEffect(() => {
    
    if (isDefined(email)) {
      reloadUsers().then((result) => {
        
        if (isDefined(result?.data)) {
          setUser(result.data)
        }
      })
    }
    
  }, [setUser, reloadUsers, email])

  return (
    <React.Fragment>
      <MainLayout header={<AppHeader />} sideMenu={<AppSideMenu />}>
        {children}
      </MainLayout>        
     {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </React.Fragment>
  )
}

export default function AppLayoutWithProviders(props: {children?: React.ReactNode}) {
  return (
    <NextAuthProvider>
      <QueryClientWrapperProvider>
        <AntdConfigProvider>
          <AppLayout {...props} />
        </AntdConfigProvider>
      </QueryClientWrapperProvider>
    </NextAuthProvider>
  );
}
