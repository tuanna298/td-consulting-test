import { Suspense } from 'react'
import { Route, Routes, Navigate } from 'react-router'

import { ROUTE_PATHS } from '@/common/constant'
import GlobalSpinner from '@/components/custom/global-spinner'
import AppLayout from '@/layouts/app-layout'
import ProtectedLayout from '@/layouts/protected-layout'
import PublicLayout from '@/layouts/public-layout'
import { initRealtimeSync } from '@/lib/realtime-sync-manager'
import { initAuthListener } from '@/lib/supabase-client'
import { lazyWithProgress } from '@/lib/utils'

const {
  ROOT,
  SIGN_IN,
  SIGN_UP,
  FORGOT_PASSWORD,
  // CANDIDATES,
  JOB_REQUIREMENTS,
} = ROUTE_PATHS

const Candidates = lazyWithProgress(() => import('@/pages/candidates'))
const JobRequirements = lazyWithProgress(
  () => import('@/pages/job-requirements')
)
const SignIn = lazyWithProgress(() => import('@/pages/sign-in'))
const SignUp = lazyWithProgress(() => import('@/pages/sign-up'))

initAuthListener()
initRealtimeSync()

function App() {
  return (
    <Routes>
      {/* App */}
      <Route
        path={ROOT}
        element={
          <Suspense fallback={<GlobalSpinner />}>
            <ProtectedLayout />
          </Suspense>
        }
      >
        <Route
          path={ROOT}
          element={
            <Suspense fallback={<GlobalSpinner />}>
              <AppLayout />
            </Suspense>
          }
        >
          <Route
            index
            element={
              <Suspense>
                <Candidates />
              </Suspense>
            }
          />
          <Route
            path={JOB_REQUIREMENTS}
            element={
              <Suspense>
                <JobRequirements />
              </Suspense>
            }
          />
        </Route>
      </Route>
      {/* Auth */}
      <Route
        path={ROOT}
        element={
          <Suspense fallback={<GlobalSpinner />}>
            <PublicLayout />
          </Suspense>
        }
      >
        <Route>
          <Route
            path={SIGN_IN}
            element={
              <Suspense>
                <SignIn />
              </Suspense>
            }
          />
          <Route
            path={SIGN_UP}
            element={
              <Suspense>
                <SignUp />
              </Suspense>
            }
          />
          <Route
            path={FORGOT_PASSWORD}
            element={<Suspense>{/* <ForgotPassword /> */}</Suspense>}
          />
        </Route>
      </Route>
      {/* Fallback for invalid routes */}
      <Route path="*" element={<Navigate to={ROOT} replace />} />
    </Routes>
  )
}

export default App
