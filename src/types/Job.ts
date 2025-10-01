// src/types/Job.ts

export interface JobLocation {
    lat: number;
    lng: number;
    description: string;
}

export interface Job {
    id: string;
    title: string;
    description: string;
    department: string; // เพิ่ม Department
    status: 'Pending' | 'In Progress' | 'Completed';
    location: JobLocation;
    // 🚨 เพิ่ม Estimated Completion Date (เป็น string ในรูปแบบ YYYY-MM-DD)
    estimatedCompletionDate?: string; 
}

// ------------------- Mock Data -------------------
// 🚨 อัปเดต Mock Data ให้มี estimatedCompletionDate
export const MOCK_JOBS: Job[] = [
    {
        id: 'JOB-001',
        title: 'Repair Air Conditioner Unit 3A',
        description: 'The AC unit in Server Room 3A is leaking water and needs immediate repair.',
        department: 'Maintenance',
        status: 'In Progress',
        location: { lat: 13.765, lng: 100.535, description: 'Siam Square' },
        estimatedCompletionDate: '2025-10-15', 
    },
    {
        id: 'JOB-002',
        title: 'Install new server rack in DC',
        description: 'Install a new 42U server rack in Data Center Zone B. Requires two engineers.',
        department: 'IT Support',
        status: 'Pending',
        location: { lat: 13.72, lng: 100.52, description: 'Sathorn Road' },
        estimatedCompletionDate: '2025-10-30', 
    },
    {
        id: 'JOB-003',
        title: 'Daily cleaning of common area 5F',
        description: 'Routine cleaning, mopping floors and emptying trash bins.',
        department: 'Facilities',
        status: 'Completed',
        location: { lat: 13.75, lng: 100.56, description: 'Sukhumvit Soi 21' },
        estimatedCompletionDate: '2025-09-28', 
    },
    {
        id: 'JOB-004',
        title: 'Check CCTV camera 12',
        description: 'Camera 12 is offline. Check network connection and power supply.',
        department: 'Security',
        status: 'In Progress',
        location: { lat: 13.70, lng: 100.58, description: 'Bang Na' },
        estimatedCompletionDate: '2025-11-05', 
    },
];