import { Outlet } from 'react-router'

import AppHeader from '@/components/custom/header/app-header'
import { AppSidebar } from '@/components/custom/side-bar/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

const AppLayout = () => {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <AppHeader />
        {/* Breakpoint Indicator - Only visible in development */}
        {/* {process.env.NODE_ENV === 'development' && <TailwindBreakpoint />} */}
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AppLayout
