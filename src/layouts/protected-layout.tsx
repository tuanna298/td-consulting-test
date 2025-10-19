import { Navigate, Outlet } from 'react-router-dom'

import { ROUTE_PATHS } from '@/common/constant'
import { useAuthStore } from '@/stores/useAuthStore'

const { SIGN_IN } = ROUTE_PATHS

const ProtectedLayout = () => {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to={SIGN_IN} replace />
  }

  return <Outlet />
}

export default ProtectedLayout
