import { clsx, type ClassValue } from 'clsx'
import { lazy } from 'react'
import { twMerge } from 'tailwind-merge'

import { APP_NAME } from '@/common/constant'
import NProgress from '@/configs/nprogress.config'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function capitalizeFirstLetter(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1)
}

export function lazyWithProgress<T extends React.ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    NProgress.start()
    try {
      const module = await factory()
      return module
    } finally {
      NProgress.done()
    }
  })
}

export function getStorageKey(key: string) {
  return `${APP_NAME.toLowerCase()}-${key}`
}
