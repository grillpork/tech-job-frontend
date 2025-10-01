'use client'
import * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  GalleryVerticalEnd,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import AdminSideBar from './SideAd';
import { title } from "process"

const adminSideBar = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Overview",
      url: "#",
      icon: SquareTerminal,
      isActive: false,
      items: [
        {
          title: "Dashboard",
          url: "/admin/dashboard",
        },
        {
          title: "New job",
          url: "/NewJob",
        },
        {
          title: "In Progress",
          url: "InProgress",
        },
        {
          title: "Completed",
          url: "Completed",
        },
      ],
    },
    {
      title: "Job Management",
      url: "",
      icon: Bot,
      isActive: false,
      items: [
        {
          title: "Location Management",
          url: "/admin/locationmanagement",
        },
      ]
    },
    {
      title: "Inventory Management",
      url: "InventoryManagement",
      icon: BookOpen,
      items: [
        {
          title: "Withdrawal Requests",
          url: "WithdrawalRequests",
        },
      ],
    },
    {
      title: "User Management",
      url: "UserManagement",
      icon: Settings2,
      items: [
        {
          title: "Job Seekers",
          url: "JobSeekers",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="font-bold flex items-center gap-2 p-2 text-4xl ml-4.5">TECH JOB</div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={adminSideBar.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={adminSideBar.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}


export default AdminSideBar