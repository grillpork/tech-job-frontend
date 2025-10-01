// app/dashboard/page.tsx
  "use client";

  import React, { useState, useEffect } from 'react';
  import { Card } from "@/components/ui/card";
  import { Separator } from "@/components/ui/separator";
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
  import { Button } from "@/components/ui/button";
  import { Checkbox } from "@/components/ui/checkbox";
  import { TrendingUp, Clock, CheckCircle, FileText, MoreVertical, Trash2, RotateCcw } from "lucide-react"; 
  import { useRouter } from 'next/navigation';

  // Import Dropdown Menu components
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu";

  // ส่วนประกอบ Layout ที่คุณมีอยู่
  import { AppSidebar } from "@/components/AdminSideBar"
  import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
  } from "@/components/ui/breadcrumb"
  import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
  } from "@/components/ui/sidebar"

  // **********************************
  // 1. GLOBAL CONFIG & TYPE DEFINITIONS
  // **********************************

  // 🚨 1.1 CONFIG: API Base URL
  // เปลี่ยนเป็น URL ที่ใช้งานจริงของคุณ
  const BASE_URL = 'https://tech-job-final-backend.onrender.com';

  type TimeRange = 'Day' | 'Month' | 'Year';

  // Helper map สำหรับแปลงชื่อ Icon (string) ที่มาจาก API เป็น Component จริง
  const ICON_MAP = {
      'TrendingUp': TrendingUp,
      'Clock': Clock,
      'CheckCircle': CheckCircle,
      'FileText': FileText,
  };

  // 1.2 Type สำหรับ Stat Cards (อ้างอิงจาก Report API)
  export type DashboardStat = {
      id: string; 
      title: string; 
      iconColor: string; 
      trendColor: string; 
      icon: keyof typeof ICON_MAP; 
      value: number;
      trend: string; // เช่น "+10% from last month"
      currentChartData?: number[];
  };

  // 1.3 Type สำหรับกราฟหลัก (Completed Graph)
  export type CompletedGraphData = {
      percentage: string;
      lastUpdated: string;
      data: number[]; 
      xLabels: string[];
  };

  // 1.4 Type สำหรับรายการอุปกรณ์คงคลัง (Inventory Item)
  export type ItemStockStatus = 'Running Low' | 'Out of Stock' | 'In Stock'; // เพิ่ม 'In Stock'
  export type ItemStock = {
      itemId: string; // อ้างอิงจาก :itemId
      itemName: string;
      stock: number;
      status: ItemStockStatus; 
  };

  // 1.5 Type สำหรับคำขอเบิกอุปกรณ์ (Inventory Request)
  export type WithdrawalRequest = {
      id: number; // อ้างอิงจาก :reqId
      header: string; // น่าจะเป็นชื่อผู้ขอหรือ Job ID
      sectionType: string; // รายละเอียดประเภท
      status: 'Pending' | 'Approved' | 'Rejected'; // อ้างอิงจาก API
      quantity: number;
  };
  
  // **********************************
  // 2. Mock Graph Component (คงเดิม)
  // **********************************
  // ... (MockGraphComponent คงเดิม)

  interface MockGraphProps {
      data: number[];
      height: string; 
      color: string; 
  }

  const MockGraphComponent: React.FC<MockGraphProps> = ({ data, height, color }) => {
      const maxVal = Math.max(...data) + 1;
      return (
          <div className={`relative w-full ${height} overflow-hidden p-1`}>
              <svg viewBox={`0 0 100 100`} preserveAspectRatio="none" className={`w-[95%] h-[95%] mx-auto ${color}`}>
                  <polyline 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="3" 
                      points={data.map((val, index) => { 
                          const x = (index / (data.length - 1)) * 100;
                          const y = 100 - (val / maxVal) * 100; 
                          return `${x},${y}`;
                      }).join(' ')}
                  />
              </svg>
          </div>
      );
  };

  // **********************************
  // 3. Deleted Items View (คงเดิม)
  // **********************************
  // ... (DeletedItemsView และ Props คงเดิม)

  interface DeletedViewProps {
    deletedItems: WithdrawalRequest[];
    onClose: () => void;
    onRestore: (id: number) => void;
    onRestoreAll: () => void;
    onDeleteSelected: (ids: number[]) => void;
    selectedRequestIds: number[];
  }

  const DeletedItemsView: React.FC<DeletedViewProps> = (props) => {
      const handleDeletePermanent = (id: number) => {
          console.log(`Permanently deleting item ID: ${id}`);
          // 🚨 TBD: ควรเรียก API DELETE /api/inventory/requests/:reqId
      };

      return (
          // Backdrop สำหรับ Popup
          <div className="fixed inset-0 bg-black/80 z-50 flex justify-center items-center p-4">
          <Card className="w-full max-w-lg bg-[#1e1e1e] border-gray-700 p-6 shadow-2xl relative">
              <div className="flex justify-between items-start border-b border-gray-700 pb-3 mb-4">
              <h3 className="text-2xl font-semibold text-white">
                  Withdrawal Request Actions 
              </h3>
              <Button onClick={props.onClose} variant="ghost" size="sm" className="text-gray-400 hover:text-white absolute top-4 right-4">
                  X
              </Button>
              </div>
              <div className="mb-6">
                  <h4 className="text-lg font-medium text-gray-300 mb-2">Selected for Deletion ({props.selectedRequestIds.length})</h4>
                  {props.selectedRequestIds.length > 0 ? (
                      <div className="p-3 bg-[#2a2a2a] rounded-md">
                          <p className="text-sm text-white mb-2">Confirm deletion of the following active request(s)?</p>
                          <Button 
                              onClick={() => props.onDeleteSelected(props.selectedRequestIds)} 
                              variant="destructive" 
                              className="w-full bg-red-600 hover:bg-red-700 text-white"
                          >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Move {props.selectedRequestIds.length} item(s) to Trash
                          </Button>
                      </div>
                  ) 
                  : (
                      <p className="text-sm text-gray-500 p-3 bg-[#2a2a2a] rounded-md">
                          Please select items in the table to move them to trash.
                      </p>
                  )}
              </div>
              <Separator className="my-4 bg-gray-700" />
              <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-medium flex items-center text-gray-300">
                      <Trash2 className="h-5 w-5 mr-2 text-red-400" />
                      Trash Bin ({props.deletedItems.length})
                  </h4>
                  {props.deletedItems.length > 0 && (
                      <Button 
                          onClick={props.onRestoreAll} 
                          variant="secondary" 
                          size="sm" 
                          className="bg-green-600 hover:bg-green-700 text-white"
                      >
                          <RotateCcw className="h-4 w-4 mr-2" /> Restore All
                      </Button>
                  )}
              </div>
              {props.deletedItems.length === 0 ?
              (
                  <p className="text-sm text-gray-500 text-center py-4 bg-[#2a2a2a] rounded-md">
                      The trash bin is empty.
                  </p>
              ) : (
                  <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
                      {props.deletedItems.map((item) => (
                          <li key={item.id} className="flex justify-between items-center p-2 bg-[#1e1e1e] rounded-sm">
                              <span className="text-sm text-gray-300">{item.header} (ID: {item.id})</span>
                              <div className="flex space-x-2">
                                  <Button 
                                      onClick={() => props.onRestore(item.id)} 
                                      variant="outline" 
                                      size="sm" 
                                      className="h-7 px-2 border-green-500 text-green-500 hover:bg-green-500/10"
                                  >
                                      Restore
                                  </Button>
                                  <Button 
                                      onClick={() => handleDeletePermanent(item.id)} 
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-7 px-2 text-red-500 hover:bg-red-500/10"
                                  >
                                      <Trash2 className="h-4 w-4" />
                                  </Button>
                              </div>
                          </li>
                      ))}
                  </ul>
              )}
          </Card>
          </div>
      );
  };


  // -----------------------------------------------------
  // Client Component หลัก
  // -----------------------------------------------------
  export default function Page() {
    const [timeRange, setTimeRange] = useState<TimeRange>('Month');
    const router = useRouter();
    
    // 🚨 1. Data States & Status
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState<DashboardStat[]>([]); 
    const [completedGraphData, setCompletedGraphData] = useState<CompletedGraphData | null>(null);
    const [itemStock, setItemStock] = useState<ItemStock[]>([]); 
    const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]); 

    // 🚨 2. Local UI States
    const [deletedRequests, setDeletedRequests] = useState<WithdrawalRequest[]>([]);
    const [selectedRequestIds, setSelectedRequestIds] = useState<number[]>([]); 
    const [showPopup, setShowPopup] = useState(false);
    const [stockFilter, setStockFilter] = useState<'All' | ItemStockStatus>('All');
    
    // 🚨 3. Authorization Token (ต้องเปลี่ยนเป็นค่าจริง)
    // *** คุณต้องนำ Access Token ที่ได้จาก /api/auth/login มาใส่ตรงนี้ ***
    const ACCESS_TOKEN = 'YOUR_ACTUAL_ACCESS_TOKEN_HERE';
    
    // **********************************
    // API FETCHING LOGIC (ใช้ Endpoint จริง)
    // **********************************
    useEffect(() => {
      const fetchDashboardData = async () => {
        setLoading(true);
        setError(null);
        
        // 🚨 Fetch Headers (ใช้สำหรับทุก API Call)
        const fetchOptions: RequestInit = {
            headers: {
                'Content-Type': 'application/json',
                // API ที่ต้องมีสิทธิ์ (All Users, Admin) ต้องมี Authorization
                'Authorization': `Bearer ${ACCESS_TOKEN}`, 
            },
        };

        try {
          // 1. Fetch Stats Card Data (จาก Reports API)
          const statsResponse = fetch(`${'https://tech-job-final-backend.onrender.com'}/api/reports/stats?range=${timeRange}`, fetchOptions);
          
          // 2. Fetch Completed Graph Data (จาก Reports API)
          const graphResponse = fetch(`${'https://tech-job-final-backend.onrender.com'}/api/reports/graph-completed?range=${timeRange}`, fetchOptions); // 🚨 Endpoint สมมติ
          
          // 3. Fetch Item Stock Data (จาก Inventory API)
          const stockResponse = fetch(`${'https://tech-job-final-backend.onrender.com'}/api/inventory/items`, fetchOptions); 
          
          // 4. Fetch Pending Withdrawal Requests Data (จาก Inventory API)
          const requestsResponse = fetch(`${'https://tech-job-final-backend.onrender.com'}/api/inventory/requests`, fetchOptions); 

          // รอการตอบกลับทั้งหมดพร้อมกัน
          const [statsRes, graphRes, stockRes, requestsRes] = await Promise.all([
              statsResponse, 
              graphResponse, 
              stockResponse, 
              requestsResponse
          ]);
          
          // ตรวจสอบสถานะการตอบกลับ
          if (!statsRes.ok) throw new Error(`Stats Fetch Error: ${statsRes.statusText}`);
          if (!graphRes.ok) throw new Error(`Graph Fetch Error: ${graphRes.statusText}`);
          if (!stockRes.ok) throw new Error(`Stock Fetch Error: ${stockRes.statusText}`);
          if (!requestsRes.ok) throw new Error(`Requests Fetch Error: ${requestsRes.statusText}`);


          // Parse JSON responses
          const statsData: DashboardStat[] = await statsRes.json();
          // 🚨 สมมติว่า graphResponse.json() จะได้ CompletedGraphData
          const graphData: CompletedGraphData = await graphRes.json(); 
          const stockData: ItemStock[] = await stockRes.json();
          const requestsData: WithdrawalRequest[] = await requestsRes.json();

          // Update states
          setStats(statsData);
          setCompletedGraphData(graphData);
          setItemStock(stockData);
          setWithdrawals(requestsData);

        } catch (err) {
          console.error("API Fetch Error:", err);
          setError(err instanceof Error ? err.message : 'An unknown error occurred while fetching data.');
        } finally {
          setLoading(false);
        }
      };

      fetchDashboardData();
    }, [timeRange, ACCESS_TOKEN]); // Dependency Array: รันเมื่อ timeRange หรือ ACCESS_TOKEN เปลี่ยนแปลง

    
    // **********************************
    // LOGIC HANDLERS (ใช้ State ใหม่)
    // **********************************
    const filteredStock = itemStock.filter(item => { 
        if (stockFilter === 'All') return true;
        return item.status === stockFilter;
    });

    const isSelectAllChecked = selectedRequestIds.length === withdrawals.length && withdrawals.length > 0;
    const isSelectAllIndeterminate = selectedRequestIds.length > 0 && selectedRequestIds.length < withdrawals.length;
    const handleSelectAll = () => {
      if (isSelectAllChecked || isSelectAllIndeterminate) {
        setSelectedRequestIds([]);
      } else {
        const allIds = withdrawals.map(request => request.id); 
        setSelectedRequestIds(allIds);
      }
    };

    const handleSelectRequest = (id: number) => {
      setSelectedRequestIds(prev => {
        if (prev.includes(id)) {
          return prev.filter(i => i !== id);
        } else {
          return [...prev, id];
        }
      });
    };

    const handleNavigate = (path: string, itemHeader?: string) => {
      let url = path;
      if (itemHeader) {
        if (path === '/inventory/item-stock') {
            url = `${path}?item=${encodeURIComponent(itemHeader)}`;
        } 
        else if (path === '/inventory/withdrawal-requests') {
            url = `${path}?item=${encodeURIComponent(itemHeader)}`;
        }
      }
      router.push(url);
    };
    const handleSetting = () => {
        handleNavigate('/settings'); 
    };
    const handleDeleteSelected = (idsToDelete: number[]) => {
      // 🚨 การลบจริงควรเรียก API DELETE /api/inventory/requests/:reqId ที่นี่
      const itemsToDelete = withdrawals.filter(item => idsToDelete.includes(item.id));
      if (itemsToDelete.length === 0) return;
      
      setDeletedRequests(prev => [...prev, ...itemsToDelete]);
      setWithdrawals(prev => prev.filter(item => !idsToDelete.includes(item.id)));
      setSelectedRequestIds([]);
      console.log(`[SIMULATION] Moved ${itemsToDelete.length} items to trash. (Call to API is needed)`);
      setShowPopup(false); 
    };
    const handleRestore = (idToRestore: number) => {
      const itemToRestore = deletedRequests.find(item => item.id === idToRestore);
      if (!itemToRestore) return;
      
      // 🚨 การอนุมัติ/ปฏิเสธ/คืนค่า ควรเรียก API POST /api/inventory/requests/:reqId/approve/reject ที่นี่
      setWithdrawals(prev => [...prev, itemToRestore].sort((a, b) => a.id - b.id)); 
      setDeletedRequests(prev => prev.filter(item => item.id !== idToRestore));
      console.log(`[SIMULATION] Item ID ${idToRestore} restored. (Call to API is needed)`);
    };

    const handleRestoreAll = () => {
      setWithdrawals(prev => [...prev, ...deletedRequests].sort((a, b) => a.id - b.id));
      setDeletedRequests([]);

      console.log("[SIMULATION] All items restored. (Call to API is needed)");
    };

    const getButtonClass = (range: 'Day' | 'Month' | 'Year') => 
      timeRange === range 
        ? "bg-white text-black hover:bg-gray-200" 
        : "bg-transparent text-gray-400 hover:bg-[#333]/50 border border-transparent";
    
    // **********************************
    // RENDER LOGIC: LOADING & ERROR HANDLING
    // **********************************
    if (loading) {
        return (
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="bg-black text-white p-6 flex justify-center items-center min-h-screen"> 
                    <p className="text-xl text-gray-400">กำลังโหลดข้อมูล Dashboard...</p>
                </SidebarInset>
            </SidebarProvider>
        );
    }

    if (error) {
        return (
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="bg-black text-white p-6"> 
                    <div className="flex flex-col items-center justify-center min-h-screen text-center">
                        <p className="text-red-500 text-2xl mb-4">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
                        <p className="text-gray-400">Error: {error}</p>
                        <p className="text-gray-400 mt-2">โปรดตรวจสอบ Access Token หรือ API Endpoint</p>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        );
    }

    // **********************************
    // RENDER LOGIC: MAIN UI (ใช้ State ใหม่ทั้งหมด)
    // **********************************
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="bg-black text-white"> 
          
          {/* HEADER / BREADCRUMB */}
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 border-b border-gray-800">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1 text-gray-400 hover:text-white" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4 bg-gray-700"
              />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="#" className="text-gray-400">
                      Building Your Application
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block text-gray-400" />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-white">Data Fetching</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>

          {/* === MAIN DASHBOARD CONTENT === */}
          <div className="flex flex-1 flex-col gap-6 p-6">
            
            {/* 🚨 Grid Container 1: CPG Card (8/12) + Stat Cards (4/12) */}
            <div className="grid grid-cols-12 gap-6"> 
              
              {/* 1A. Completed Graph Card (8/12 ส่วน) */}
              <Card className="col-span-12 lg:col-span-8 p-4 bg-[#1e1e1e] border-none shadow-xl">
                <h2 className="text-xl font-semibold mb-4">Completed Graph</h2>
                
                <div className="border-b border-gray-700/50 pb-4 mb-4">
                    {/* ปุ่ม Day/Mount/Year */}
                    <div className="flex space-x-2 mb-4">
                      <Button onClick={() => setTimeRange('Day')} className={getButtonClass('Day')} variant="ghost" size="sm">Day</Button>
                      <Button onClick={() => setTimeRange('Month')} className={getButtonClass('Month')} variant="ghost" size="sm">Month</Button>
                      <Button onClick={() => setTimeRange('Year')} className={getButtonClass('Year')} variant="ghost" size="sm">Year</Button>
                    </div>
                    
                    {/* พื้นที่กราฟหลัก (h-40) */}
                    {completedGraphData && completedGraphData.data.length > 0 ? (
                        <div className="h-40 w-full flex items-end mb-1 p-2 bg-gray-500/10 border border-gray-700/50 rounded-md">
                            <MockGraphComponent 
                                data={completedGraphData.data} 
                                height="h-full" 
                                color="text-green-500" 
                            />
                        </div>
                    ) : (
                        <div className="h-40 w-full flex items-center justify-center mb-1 p-2 bg-gray-500/10 border border-gray-700/50 rounded-md text-gray-400">
                            No chart data available for {timeRange}.
                        </div>
                    )}

                    {/* แกน X (X-axis) จำลอง */}
                    <div className="w-full h-4 flex justify-between px-2">
                      {completedGraphData?.xLabels.map((label, index) => ( 
                        <span key={index} className="text-xs text-gray-400">{label}</span>
                      ))}
                    </div>
                    
                    <div className="mt-2 flex justify-between items-end">
                      <p className="text-3xl font-bold text-green-500">{completedGraphData?.percentage}</p> 
                      <p className="text-xs text-gray-500">Last updated: {completedGraphData?.lastUpdated}</p> 
                    </div>
                </div>

                {/* 🚨 ส่วน Low Stock Equipment/Materials List (ส่วนล่าง) */}
                <div>
                    <div className="flex justify-between items-center mb-3"> 
                        <h3 className="text-lg font-semibold text-gray-300">Low Stock Equipment/Materials</h3>
                        
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button 
                                    variant="outline" 
                                    className="bg-transparent border-gray-700 text-gray-300 hover:bg-[#333] hover:text-white"
                                    size="sm"
                                >
                                    {stockFilter}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-[#1e1e1e] border-gray-700 text-white">
                                {['All', 'Running Low', 'Out of Stock'].map((status) => (
                                    <DropdownMenuItem 
                                        key={status}
                                        className={`cursor-pointer ${stockFilter === status ? 'bg-[#333] text-white' : 'focus:bg-[#2a2a2a]'}`}
                                        onClick={() => setStockFilter(status as 'All' | ItemStockStatus)}
                                    >
                                        {status}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    
                    {/* Container สำหรับการเลื่อนดูข้อมูล */}
                    <div className="max-h-[170px] overflow-y-auto"> 
                        <Table>
                            <TableHeader> 
                                <TableRow className="border-b-gray-700 hover:bg-[#1e1e1e] sticky top-0 bg-[#1e1e1e]">
                                    <TableHead className="text-gray-400">Item ID</TableHead>
                                    <TableHead className="text-gray-400">Item Name</TableHead>
                                    <TableHead className="text-gray-400">Status</TableHead> 
                                    <TableHead className="text-gray-400 text-right">Stock</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredStock.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-gray-500 py-4">
                                            No items found with status: {stockFilter}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredStock.map((item, index) => (
                                        <TableRow 
                                            key={index} 
                                            className="border-b-gray-700 hover:bg-[#2a2a2a] cursor-pointer"
                                            onClick={() => handleNavigate('/inventory/item-stock', item.itemName)} 
                                        >
                                            <TableCell className="font-medium text-white">{item.itemId}</TableCell>
                                            <TableCell className="text-gray-300">{item.itemName}</TableCell>
                                            
                                            <TableCell>
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                                                     ${item.status === 'Out of Stock' ? 'bg-red-900/50 text-red-400' : 
                                                      item.status === 'Running Low' ? 'bg-yellow-900/50 text-yellow-400' : 
                                                      'bg-green-900/50 text-green-400'
                                                  }`
                                                }>
                                                    {item.status}
                                                </span>
                                            </TableCell>
    
                                            <TableCell className="text-right text-gray-300">{item.stock}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
              </Card>

              {/* 1B. Stat Cards */}
              <div className="col-span-12 lg:col-span-4 flex flex-col gap-6"> 
                {stats.map((stat) => { 
                    const IconComponent = ICON_MAP[stat.icon]; 
                    return (
                        <Card 
                            key={stat.id} 
                            className={`p-4 bg-[#1e1e1e] border-none shadow-xl flex-1`} 
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-lg text-gray-400 font-normal flex items-center">
                                        {stat.title}
                                    </h3>
                                    <p className="text-4xl font-bold mt-1 text-white">{stat.value}</p> 
                                </div>
                                {IconComponent && <IconComponent className={`h-8 w-8 ${stat.iconColor}`} />} 
                            </div>
                            
                            {/* กราฟเล็ก */}
                            {stat.currentChartData && stat.currentChartData.length > 0 && (
                                <>
                                    <div className="w-full mt-3 flex items-end mb-1 p-2 bg-gray-500/10 border border-gray-700/50 rounded-md"> 
                                        <MockGraphComponent 
                                            data={stat.currentChartData} 
                                            height="h-10" 
                                            color={stat.trendColor} 
                                        />
                                    </div>
                                    <div className="w-full h-4 flex justify-between px-2 mb-2">
                                        <span className="text-xs text-gray-400">{timeRange === 'Day' ? 'Start' : (timeRange === 'Month' ? 'Mar 01' : 'Jan')}</span>
                                        <span className="text-xs text-gray-400">{timeRange === 'Day' ? 'End' : (timeRange === 'Month' ? 'Mar 31' : 'Dec')}</span>
                                    </div>
                                </>
                            )}

                            <p className={`text-sm ${stat.trendColor}`}>{stat.trend}</p> 
                        </Card>
                    );
                })}
              </div>
            </div>


            {/* 🚨 Grid Container 2: Withdraw Requests Table (เต็มความกว้าง) */}
            <div className="grid grid-cols-12 gap-6">
              
              {/* 2A. Withdraw Requests Table (12/12 ส่วน) */}
              <Card className="col-span-12 p-4 bg-[#1e1e1e] border-none shadow-xl">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Pending Withdrawal Requests</h2>
                  
                  <div className='flex space-x-2'>
                    {/* ปุ่มเปิด Popup */}
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-gray-400 hover:bg-[#333] relative"
                        onClick={() => setShowPopup(true)}
                    >
                        <Trash2 className="h-5 w-5 mr-1" />
                        Trash / Actions 
                        {(deletedRequests.length > 0 || selectedRequestIds.length > 0) && (
                            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full animate-pulse"></span>
                        )}
                    </Button>

                    <Button variant="ghost" size="icon" className="text-gray-400 hover:bg-[#333]">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                {/* Deleted/Actions Popup */}
                {showPopup && (
                  <DeletedItemsView 
                    deletedItems={deletedRequests}
                    onClose={() => setShowPopup(false)}
                    onRestore={handleRestore}
                    onRestoreAll={handleRestoreAll}
                    onDeleteSelected={handleDeleteSelected}
                    selectedRequestIds={selectedRequestIds}
                  />
                )}
                
                {/* ตารางหลัก */}
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-gray-700 hover:bg-[#1e1e1e]">
                      <TableHead className="w-[50px] text-gray-400">
                        <Checkbox 
                          id="selectAll" 
                          className="data-[state=checked]:bg-white data-[state=checked]:text-black" 
                          checked={isSelectAllChecked}
                          aria-checked={isSelectAllIndeterminate ? 'mixed' : isSelectAllChecked}
                          onClick={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="text-gray-400">Header / Requester</TableHead>
                      <TableHead className="text-gray-400">Section Type</TableHead>
                      <TableHead className="text-gray-400">Status</TableHead>
                      <TableHead className="text-gray-400 text-right">Quantity</TableHead>
                      <TableHead className="w-[50px] text-gray-400"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {withdrawals.length === 0 ?
                    ( // กรณีไม่มีรายการ
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-gray-500 py-4">
                          No pending withdrawal requests found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      withdrawals.map((request) => (
                        <TableRow 
                          key={request.id} 
                          className={`border-b-gray-700 cursor-pointer ${selectedRequestIds.includes(request.id) ? 'bg-[#2a2a2a]' : 'hover:bg-[#2a2a2a]'}`}
                        >
                          {/* Cell: Checkbox */}
                          <TableCell 
                            className="w-[50px]"
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleSelectRequest(request.id); 
                            }}
                          >
                            <Checkbox 
                              id={`request-${request.id}`} 
                              className="data-[state=checked]:bg-white data-[state=checked]:text-black" 
                              checked={selectedRequestIds.includes(request.id)}
                            />
                          </TableCell>
                          
                          {/* Cell: Clickable Content */}
                          <TableCell 
                            className="font-medium text-white" 
                            onClick={() => handleNavigate('/inventory/withdrawal-requests', request.header)}
                          >
                            {request.header}
                          </TableCell>
                          <TableCell 
                            className="text-gray-300"
                            onClick={() => handleNavigate('/inventory/withdrawal-requests', request.header)}
                          >
                            {request.sectionType}
                          </TableCell>
                          <TableCell 
                            onClick={() => handleNavigate('/inventory/withdrawal-requests', request.header)}
                          >
                            <div className="flex items-center space-x-1 text-yellow-500">
                              <Clock className="h-4 w-4" />
                              <span>{request.status}</span>
                            </div>
                          </TableCell>
                          <TableCell 
                            className="text-right text-gray-300"
                            onClick={() => handleNavigate('/inventory/withdrawal-requests', request.header)}
                          >
                            {request.quantity}
                          </TableCell>

                          {/* Cell: Dropdown - ปุ่ม More options */}
                          <TableCell 
                            className="w-[50px]"
                            onClick={(e) => e.stopPropagation()} 
                          >
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-gray-400 hover:bg-[#333]">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="bg-[#1e1e1e] border-gray-700 text-white">
                                <DropdownMenuItem 
                                  className="focus:bg-[#2a2a2a] cursor-pointer text-green-400"
                                  onClick={() => console.log(`[ACTION] Call API POST /api/inventory/requests/${request.id}/approve`)}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" /> Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="focus:bg-[#2a2a2a] cursor-pointer text-red-400"
                                  onClick={() => console.log(`[ACTION] Call API POST /api/inventory/requests/${request.id}/reject`)}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" /> Reject
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="focus:bg-[#2a2a2a] cursor-pointer"
                                  onClick={() => handleNavigate('/inventory/withdrawal-requests', request.header)}
                                >
                                  View detail
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="focus:bg-red-700 text-red-400 cursor-pointer"
                                  onClick={() => {
                                    setSelectedRequestIds([request.id]);
                                    setShowPopup(true);
                                  }}
                                >
                                  Move to Trash (Soft Delete)
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Card>
            </div>

          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }