import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useSidebar } from '@/components/ui/sidebar'

const AppHeader = () => {
  const { activeSidebar } = useSidebar()

  const titles: Record<string, string> = {
    candidates: 'Candidates',
    'job-requirements': 'Job Requirements',
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">
          {titles[activeSidebar] || 'Default Title'}
        </h1>
      </div>
    </header>
  )
}

export default AppHeader
