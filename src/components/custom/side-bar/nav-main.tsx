import { IconCirclePlusFilled, IconBriefcaseFilled } from '@tabler/icons-react'
import { useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

export function NavMain() {
  const navigate = useNavigate()
  const { activeSidebar, setActiveSidebar } = useSidebar()
  const location = useLocation()

  // Danh sách menu
  const menuItems = [
    {
      id: 'candidates',
      label: 'Candidates',
      icon: IconCirclePlusFilled,
      href: '/',
    },
    {
      id: 'job-requirements',
      label: 'Job Requirements',
      icon: IconBriefcaseFilled,
      href: '/job-requirements',
    },
  ]

  const derivedActiveId = useMemo(() => {
    const path = location.pathname
    if (path === '/' || path.startsWith('/candidates')) return 'candidates'
    if (path.startsWith('/job-requirements')) return 'job-requirements'
    return activeSidebar // fallback to current state if unmatched
  }, [location.pathname, activeSidebar])

  useEffect(() => {
    if (derivedActiveId && derivedActiveId !== activeSidebar) {
      setActiveSidebar(derivedActiveId)
    }
  }, [derivedActiveId, activeSidebar, setActiveSidebar])

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {menuItems.map((item) => {
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => {
                    navigate(item.href)
                    setActiveSidebar(item.id)
                  }}
                  tooltip={item.label}
                  className={cn(
                    'flex items-center gap-2 min-w-8 px-3 py-2 rounded-md duration-200 ease-linear transition-colors cursor-pointer',
                    derivedActiveId === item.id
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
