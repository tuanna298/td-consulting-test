import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { ROUTE_PATHS } from '@/common/constant'
import { useAuthStore } from '@/stores/useAuthStore'

const { ROOT, SIGN_IN } = ROUTE_PATHS

const PublicLayout = () => {
  const user = useAuthStore((state) => state.user)
  const { pathname } = useLocation()

  if (user && pathname.includes(SIGN_IN)) {
    return <Navigate to={ROOT} replace />
  }

  return <Outlet />
}

export default PublicLayout
