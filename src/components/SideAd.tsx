import { siteConfig } from '@/config/site'
import React from 'react'
import clsx from "clsx";
import Link from "next/link";

const AdminSideBar = () => {
  return (
    <div>
      {siteConfig.employeeNavMenuItems.map((item) => (
        <Link href={item.href}   key={item.href}>
          {
            item.label  
          }
        </Link>
      ))}
    </div>
  )
}

export default AdminSideBar