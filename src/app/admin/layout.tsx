// src/app/admin/layout.tsx
// ใช้ 'use client' เนื่องจาก SidebarProvider และ AppSidebar เป็น Client Component

"use client"

import React from 'react';
// 🚨 Path สำหรับ SidebarProvider (จากโฟลเดอร์ ui/sidebar.tsx)
import { SidebarProvider } from '@/components/ui/sidebar'; 

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // 🚨 SidebarProvider ห่อหุ้มเนื้อหาทั้งหมดของ /admin/*
    <SidebarProvider> 
        {children}
    </SidebarProvider>
  )
}