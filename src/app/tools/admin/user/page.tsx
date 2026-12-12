'use client'

import React from 'react'
import { toNumber } from 'lodash'
import UserData from './[...id]/User'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'


const CurrentUserPage = () => {

  const currentUserId = useCurrentUserStore((state) => state.user?.id)

  return <UserData userId={toNumber(currentUserId ?? 0)} />
}

export default CurrentUserPage
