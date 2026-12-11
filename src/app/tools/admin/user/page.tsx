'use client'

import React from 'react'
import { useAppSelector } from '@/app/redux/hooks'
import { toNumber } from 'lodash'
import UserData from './[...id]/User'


const CurrentUserPage = () => {

  const currentUserId = useAppSelector((state) => state.currentUser.user?.id)

  return <UserData userId={toNumber(currentUserId ?? 0)} />
}

export default CurrentUserPage
