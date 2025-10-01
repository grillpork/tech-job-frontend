'use client';

import React, { createContext, useContext, useState, useMemo } from 'react';

/**
 * Interface สำหรับ Context ของ Sidebar
 */
interface SidebarContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  // เพิ่ม state หรือฟังก์ชันอื่นๆ ที่จำเป็นสำหรับ sidebar
}

// 1. สร้าง Context
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

/**
 * Component Provider ที่ห่อหุ้ม Children และให้ Context แก่ Component ลูก
 */
export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false); // สถานะเริ่มต้นของ Sidebar (เปิด/ปิด)

  const value = useMemo(() => ({
    isOpen,
    setIsOpen,
  }), [isOpen]);

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
};

/**
 * Custom Hook สำหรับการเรียกใช้ Sidebar context
 * นี่คือ Hook ที่ AppSidebar (หรือ Component อื่นๆ) เรียกใช้ และเป็นสาเหตุของ Runtime Error
 */
export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    // 🚨 นี่คือ Error Message ที่คุณเห็น (แต่จะไม่เกิดขึ้นอีกเมื่อถูกห่อหุ้มด้วย Provider)
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
};
