"use client"

import axios from "axios";
import { getSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { isAxiosError } from "axios";

const defaultOptions = {
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL,
  headers: {
    "Content-type": "application/json",
  }
};

// Simple session cache to avoid calling getSession() on every request
let cachedSession: Awaited<ReturnType<typeof getSession>> | null = null;
let sessionCacheTime = 0;
const SESSION_CACHE_TTL = 30 * 1000; // 30 seconds

const getCachedSession = async () => {
  const now = Date.now();
  if (cachedSession && now - sessionCacheTime < SESSION_CACHE_TTL) {
    return cachedSession;
  }
  cachedSession = await getSession();
  sessionCacheTime = now;
  return cachedSession;
};

const AxiosClient = () => {

  const instance = axios.create(defaultOptions);

  instance.interceptors.request.use(async (request) => {
    const session = await getCachedSession();
    
    if (session) {
      request.headers['Authorization'] = `Bearer ${session.authToken}`;
      if (session.user?.email) {
        request.headers['userEmail'] = session.user.email;
      }
    }
    
    return request;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (isAxiosError(error) && error.response?.status === 401) {
        // The root layout renders the login form inline when the session is
        // gone; the next-auth default signin page is not used.
        signOut({ callbackUrl: '/' });
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export default AxiosClient();
