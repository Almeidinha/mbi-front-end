"use client"
export const setLSItem = (key: string, item: string | Object) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(item));
  }
};

const APP_STORAGE_PREFIX = 'mbi_';

export const clearStore = () => {
  if (typeof window !== 'undefined') {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(APP_STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  }
};

export const removeLSItem = (key: string) => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(key);
  }
};

export const getSLItem = (key: string) => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(key);
  }
  return ''

};