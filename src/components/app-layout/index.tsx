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

const AppLayout: React.FC<{children?: React.ReactNode}> = ({ children }) => {

  const { data: session } = useSession();

  const {
    reloadUsers,
  } =  useUserSessionQuery(session?.user.email)

  useEffect(() => {
    
    if (isDefined(session?.user.email)) {
      reloadUsers().then((result) => {
        
        if (isDefined(result?.data)) {
          // User data is now managed via next-auth session and React Query
          // Redux store has been removed
        }
      })
    }
    
  }, [reloadUsers, session?.user.email])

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
