'use client'

import React from 'react'
import { useSession } from "next-auth/react";
import { toNumber } from 'lodash'
import UserData from './[...id]/User'


const CurrentUserPage = () => {

  const { data: session } = useSession()
  const currentUserId = (session?.user as any)?.id

  return <UserData userId={toNumber(currentUserId ?? 0)} />
}

export default CurrentUserPage
