"use client";

import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Job, JobLocation } from '@/types/Job'; 
import { LatLngExpression } from 'leaflet';

// 🚨 (สำคัญมาก) ต้องมั่นใจว่า Path นี้ถูกต้อง
import { SidebarProvider } from '@/providers/SidebarProvider'; 

// นำเข้า Components
import { AppSidebar } from '@/components/AdminSideBar'; 
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"; 
import { Edit, MapPin, Plus } from 'lucide-react'; 

import JobEditForm from '@/components/JobEditForm'; 

// Dynamic Import Map Component - ตรวจสอบให้มั่นใจว่า ssr: false และมี loading component
// 🚨 การตั้งค่านี้ถูกต้องแล้ว แต่เราจะมั่นใจว่ามีการ Import Component ที่ถูกแก้ไขแล้ว
const JobMap = dynamic(() => import('@/components/JobMap'), {
    ssr: false, 
    loading: () => <div className="h-[50vh] bg-[#1e1e1e] border border-gray-700/50 flex items-center justify-center rounded-lg text-white">Loading Map...</div>,
});

// Helper function to create a new unique ID
const createNewJobId = (jobs: Job[]): string => {
    // Finds the highest existing number in ID and increments it
    const maxId = jobs.reduce((max, job) => {
        // Ensure job.id is a string and matches the pattern
        const match = job.id.match(/JOB-(\d+)/);
        const num = match ? parseInt(match[1]) : 0;
        return num > max ? num : max;
    }, 0);
    return `JOB-${String(maxId + 1).padStart(3, '0')}`;
};

// Define default structure for a new job
const DEFAULT_NEW_JOB_TEMPLATE = {
    title: 'New Job Title',
    description: 'Description of the new task',
    status: 'Pending', // Default status
    department: 'Operations',
    estimatedCompletionDate: undefined,
    mapUrl: 'placeholder',
};


export default function JobManagementPage() {
    // 🚨 1. ล้างข้อมูล Mock
    const [jobs, setJobs] = useState<Job[]>([]); // Start with an empty list
    
    // States for Editing existing jobs
    const [editingJob, setEditingJob] = useState<Job | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false); 
    
    // 🚨 States for Adding new jobs (NEW)
    const [isAddingMode, setIsAddingMode] = useState(false); // Map marking mode active
    const [newJobLocation, setNewJobLocation] = useState<JobLocation | null>(null); // Location clicked on map
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false); // Dialog for the new job form

    const [mapCenter, setMapCenter] = useState<LatLngExpression>([13.7563, 100.5018]); // Bangkok default center

    // --- Handlers for EDITING existing jobs ---
    const handleEdit = (job: Job) => {
        // Clear adding state if editing starts
        setIsAddingMode(false);
        setNewJobLocation(null);
        setIsAddDialogOpen(false);

        setEditingJob(job);
        setIsEditDialogOpen(true); 
        setMapCenter([job.location.lat, job.location.lng]);
    };

    const handleSave = (updatedJob: Job) => {
        // For existing job updates
        setJobs(prevJobs => prevJobs.map(job => 
            job.id === updatedJob.id ? updatedJob : job
        ));
        setEditingJob(null);
        setIsEditDialogOpen(false); 
    };

    const handleCancelEdit = () => {
        setEditingJob(null);
        setIsEditDialogOpen(false); 
    };

    // --- Handlers for ADDING new jobs (NEW) ---
    const handleSaveNewJob = (newJobData: Job) => {
        // 🚨 This function saves the new job and closes the dialog
        const finalJob: Job = {
            ...newJobData,
            // เรียกใช้ createNewJobId ณ จุดนี้ (เมื่อจะ Save จริงๆ)
            id: createNewJobId(jobs), 
        };

        setJobs(prevJobs => [...prevJobs, finalJob]);
        
        // Reset states for adding
        setNewJobLocation(null);
        setIsAddDialogOpen(false); 
        setIsAddingMode(false);
    };

    const handleCancelAdd = () => {
        // Reset states if the user cancels the Add dialog
        setNewJobLocation(null);
        setIsAddDialogOpen(false); 
        setIsAddingMode(false);
    };


    // 🚨 Logic การ Pin Map (Combined for Edit Pinning AND New Job Marking)
    const handleMapClick = useCallback((lat: number, lng: number) => {
        const newLocation: JobLocation = {
            lat: lat,
            lng: lng,
            description: `Manual Pick (${lat.toFixed(6)}, ${lng.toFixed(6)})`,
        };
        setMapCenter([lat, lng]); 

        if (editingJob && isEditDialogOpen) {
            // Case 1: Pinning location for an existing job that is being edited
            setEditingJob(prev => prev ? { ...prev, location: newLocation } : null);
        } else if (isAddingMode) {
            // Case 2: Marking a new job location -> opens form
            setNewJobLocation(newLocation); // Set location
            setIsAddDialogOpen(true); // Open the Add Job dialog
            setIsAddingMode(false); // Exit marking mode once location is picked
        }
    }, [editingJob, isEditDialogOpen, isAddingMode]);

    const allJobLocations: JobLocation[] = useMemo(() => 
        jobs.map(job => job.location), 
        [jobs]
    );
    
    // Create the template job with the pinned location for the form
    const jobTemplateForAdding: Job | null = useMemo(() => {
        if (!newJobLocation) return null;

        return {
            id: 'NEW', // Temp ID for the form
            ...DEFAULT_NEW_JOB_TEMPLATE,
            location: newJobLocation,
        };
    // แก้ไข: ลบ 'jobs' ออกจาก dependency array เพื่อให้ทำงานเมื่อมีการปักหมุดใหม่เท่านั้น
    }, [newJobLocation]); 


    return (
        // 🚨 การห่อหุ้มด้วย SidebarProvider ถูกต้องแล้ว
        <SidebarProvider> 
            <div className="flex min-h-screen bg-black text-white">
                
                {/* Sidebar component */}
                <AppSidebar className="fixed inset-y-0 left-0 hidden lg:flex z-50" /> 

                {/* Main Content Area: ใช้ flex-col และ h-full เพื่อจัด Map และ List */}
                <main className="flex-1 lg:ml-[260px] p-8 flex flex-col h-full min-h-screen"> 
                    
                    

                    {/* === ROW 1: MAP UI (ขยายเต็มกว้าง) === */}
                    <div className="bg-[#1e1e1e] border border-gray-700/50 p-4 rounded-lg shadow-lg mb-4 flex-none relative"> {/* Changed to bg-gray-800 and shadow-lg */}
                        <h2 className="text-xl font-semibold mb-3 flex items-center">
                            <MapPin className="h-5 w-5 mr-2 text-[#af0000]" />
                            Job Locations Map 
                            {/* แสดงสถานะ Pin Mode */}
                            {isAddingMode ? (
                                <span className="text-sm ml-2 text-green-400 font-semibold animate-pulse"> (MARKING MODE: Click on map to set new job location)</span>
                            ) : editingJob ? (
                                <span className="text-sm ml-2 text-yellow-400 font-semibold"> (PIN MODE: Click on map to update job location)</span>
                            ) : (
                                <span className="text-sm ml-2 text-blue-400"> (Click 'Add' or 'Edit' to enable Pin Mode)</span>
                            )}
                        </h2>
                        
                        {/* กำหนดความสูงให้ Map Container (50% ของ Viewport Height) */}
                        <div className={`h-[50vh] ${isAddingMode ? 'cursor-crosshair' : ''}`}> 
                            <JobMap 
                                jobs={allJobLocations} 
                                editingJobLocation={editingJob?.location} 
                                center={mapCenter}
                                onMapClick={handleMapClick} 
                                isAddingMode={isAddingMode}     
                                newJobLocation={newJobLocation} 
                            />
                        </div>

                        {/* 🚨 ปุ่มมาร์กจุด (ล่างขวาของแผนที่) */}
                        <Button
                            onClick={() => {
                                // Clear any existing edit job and enter adding mode
                                setEditingJob(null);
                                setIsEditDialogOpen(false);
                                setNewJobLocation(null);
                                // Toggle isAddingMode
                                setIsAddingMode(prev => !prev);
                            }}
                            className={`absolute bottom-8 right-8  transition-colors duration-200 shadow-xl ${isAddingMode ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                            // 🚨 แก้ไข: ปิดใช้งานปุ่มหาก Dialog ใดๆ เปิดอยู่ (รวมถึง isAddDialogOpen)
                            disabled={isAddDialogOpen || isEditDialogOpen} 
                        >
                            {isAddingMode ? 'Cancel Marking' : 'Add Job Location'}
                            {!isAddingMode && <Plus className="h-5 w-5 ml-2" />}
                        </Button>

                    </div>

                    {/* === ROW 2: JOB LIST / TABLE (กินพื้นที่ความสูงที่เหลือ) === */}
                    <div className="bg-[#1e1e1e] border border-gray-700/50 p-4 rounded-lg shadow-lg overflow-hidden flex-1 flex flex-col"> {/* Changed to bg-gray-800 and shadow-lg */}
                        <h2 className="text-xl font-semibold mb-4 flex-none">Job List ({jobs.length})</h2>
                        
                        {/* Div สำหรับ Table ที่มีการ Scroll (กินพื้นที่ที่เหลือ) */}
                        <div className="overflow-y-auto flex-1">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-b-gray-700 hover:bg-gray-900 sticky top-0 bg-[#1e1e1e] z-10">
                                        <TableHead className="w-[100px] text-gray-400">ID</TableHead>
                                        <TableHead className="text-[gray-400] min-w-[200px]">Title</TableHead>
                                        <TableHead className="text-gray-400">Department</TableHead>
                                        <TableHead className="text-gray-400">Status</TableHead>
                                        <TableHead className="text-gray-400">Est. Date</TableHead> 
                                        <TableHead className="text-gray-400 w-[70px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {jobs.map((job) => (
                                        <TableRow 
                                            key={job.id} 
                                            className={`border-b-gray-800 cursor-pointer ${editingJob?.id === job.id ? 'bg-blue-900/50' : 'hover:bg-gray-800'}`}
                                        >
                                            <TableCell className="font-medium" onClick={() => handleEdit(job)}>{job.id}</TableCell>
                                            <TableCell className="text-white" onClick={() => handleEdit(job)}>{job.title}</TableCell>
                                            <TableCell onClick={() => handleEdit(job)}>{job.department}</TableCell>
                                            <TableCell onClick={() => handleEdit(job)}>
                                                {/* Assuming a Badge component is configured with variants */}
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                    job.status === 'Completed' ? 'bg-green-600/30 text-green-400' :
                                                    job.status === 'In Progress' ? 'bg-yellow-600/30 text-yellow-400' :
                                                    job.status === 'Pending' ? 'bg-red-600/30 text-red-400' :
                                                    'bg-gray-600/30 text-gray-400'
                                                }`}>
                                                    {job.status}
                                                </span>
                                            </TableCell>
                                            {/* แสดง Estimated Completion Date */}
                                            <TableCell>{job.estimatedCompletionDate || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    onClick={(e) => { e.stopPropagation(); handleEdit(job); }}
                                                    className="text-gray-400 hover:text-blue-400"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {jobs.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center text-gray-500 py-10">
                                                Job list is empty. Click "Add Job Location" button to create a new job!
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </main>
                
                {/* 1. JOB EDIT FORM DIALOG (สำหรับแก้ไขงานที่มีอยู่) */}
                <Dialog open={isEditDialogOpen} onOpenChange={handleCancelEdit}>
                    {/* 🚨 เปลี่ยนพื้นหลัง Dialog Content เป็นสีเข้ม */}
                    <DialogContent className="sm:max-w-lg bg-[#1e1e1e] border border-gray-700/50 text-white p-0"> 
                        <DialogHeader className="p-4 border-b border-gray-700">
                            <DialogTitle className="text-lg font-bold">Edit Job: {editingJob?.id || "Loading..."}</DialogTitle>
                        </DialogHeader>
                        {editingJob && (
                            <JobEditForm
                                job={editingJob}
                                onSave={handleSave}
                                onCancel={handleCancelEdit}
                            />
                        )}
                    </DialogContent>
                </Dialog>

                {/* 🚨 2. JOB ADD FORM DIALOG (สำหรับเพิ่มงานใหม่ - Pop-up) */}
                <Dialog open={isAddDialogOpen && !!jobTemplateForAdding} onOpenChange={handleCancelAdd}>
                    {/* 🚨 เปลี่ยนพื้นหลัง Dialog Content เป็นสีเข้ม */}
                    <DialogContent className="sm:max-w-lg  bg-[#1e1e1e] border border-gray-700/50 text-white p-0">
                        <DialogHeader className="p-4 border-b border-gray-700">
                            <DialogTitle className="text-lg font-bold">Add New Job</DialogTitle>
                        </DialogHeader>
                        {jobTemplateForAdding && (
                            <JobEditForm
                                job={jobTemplateForAdding} // ใช้ Job Template พร้อมพิกัดที่เพิ่งคลิก
                                onSave={handleSaveNewJob} // ใช้ Handler สำหรับ Add New Job
                                onCancel={handleCancelAdd}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </SidebarProvider>
    );
}
