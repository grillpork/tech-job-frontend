"use client";

import React, { useState, useEffect } from 'react';
import { Job } from '@/types/Job';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, MapPin } from 'lucide-react';
import { format } from 'date-fns';

interface JobEditFormProps {
    job: Job;
    onSave: (updatedJob: Job) => void;
    onCancel: () => void;
}

// สถานะงานที่มีทั้งหมด (ใช้สำหรับ Select Box)
const JOB_STATUSES = ['Pending', 'In Progress', 'Completed', 'On Hold', 'Canceled'];

/**
 * ฟอร์มสำหรับแก้ไขหรือเพิ่ม Job
 */
const JobEditForm: React.FC<JobEditFormProps> = ({ job, onSave, onCancel }) => {
    // State สำหรับเก็บข้อมูลที่กำลังแก้ไข
    const [formData, setFormData] = useState<Job>(job);
    
    // ตั้งค่า formData เมื่อ job prop เปลี่ยน (กรณีที่ใช้ฟอร์มเดียวกันสำหรับ Add/Edit)
    useEffect(() => {
        setFormData(job);
    }, [job]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleSelectChange = (id: 'status' | 'department', value: string) => {
        setFormData(prev => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleDateChange = (date: Date | undefined) => {
        setFormData(prev => ({
            ...prev,
            estimatedCompletionDate: date ? format(date, 'yyyy-MM-dd') : undefined,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const isNewJob = formData.id === 'NEW';
    const formTitle = isNewJob ? '🎯 Add New Job' : `✏️ Edit Job: ${formData.id}`;

    // แปลงวันที่ Estimated Completion Date จาก string เป็น Date object สำหรับ Calendar
    const selectedDate = formData.estimatedCompletionDate 
        ? new Date(formData.estimatedCompletionDate + 'T00:00:00') 
        : undefined;

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-white border-b border-gray-700 pb-3">{formTitle}</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Job Title */}
                <div className="grid w-full items-center gap-1.5">
                    <label htmlFor="title" className="text-sm font-medium text-gray-400">Title</label>
                    <Input 
                        type="text" 
                        id="title" 
                        value={formData.title} 
                        onChange={handleChange} 
                        required
                        className="bg-gray-800 border-gray-700 text-white"
                    />
                </div>

                {/* Description */}
                <div className="grid w-full items-center gap-1.5">
                    <label htmlFor="description" className="text-sm font-medium text-gray-400">Description</label>
                    <Textarea 
                        id="description" 
                        value={formData.description} 
                        onChange={handleChange} 
                        rows={3}
                        className="bg-gray-800 border-gray-700 text-white"
                    />
                </div>

                {/* Status & Department (อยู่ในแถวเดียวกัน) */}
                <div className="grid grid-cols-2 gap-4">
                    {/* Status Select Field (ที่หายไป) */}
                    <div className="grid w-full items-center gap-1.5">
                        <label htmlFor="status" className="text-sm font-medium text-gray-400">Status</label>
                        <Select value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
                            <SelectTrigger id="status" className="w-full bg-gray-800 border-gray-700 text-white [&>span]:text-white">
                                <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700 text-white">
                                {JOB_STATUSES.map(status => (
                                    <SelectItem key={status} value={status}>{status}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Department Input Field */}
                    <div className="grid w-full items-center gap-1.5">
                        <label htmlFor="department" className="text-sm font-medium text-gray-400">Department</label>
                        <Input 
                            type="text" 
                            id="department" 
                            value={formData.department} 
                            onChange={handleChange} 
                            required
                            className="w-[150px] bg-gray-800 border-gray-700 text-white"
                        />
                    </div>
                </div>

                {/* Estimated Completion Date Field (ที่หายไป) */}
                <div className="grid w-full items-center gap-1.5">
                    <label htmlFor="date" className="text-sm font-medium text-gray-400">Estimated Completion Date</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={`w-[240px] justify-start text-left font-normal bg-gray-800 border-gray-700 hover:bg-gray-700 ${!formData.estimatedCompletionDate ? "text-muted-foreground" : "text-white"}`}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4 text-gray-400" />
                                {formData.estimatedCompletionDate ? (
                                    format(selectedDate!, "PPP")
                                ) : (
                                    <span className="text-gray-400">Pick a date</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-gray-800 border-gray-700" align="start">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={handleDateChange}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>
                
                {/* Location Display */}
                <div className="flex items-center space-x-2 p-2 bg-gray-800 rounded-md border border-gray-700">
                    <MapPin className="h-5 w-5 text-red-500 flex-shrink-0" />
                    <span className="text-sm text-gray-300 truncate">
                        Location: Lat {formData.location.lat.toFixed(6)}, Lng {formData.location.lng.toFixed(6)} 
                        ({formData.location.description})
                    </span>
                    <span className="text-xs text-blue-400 ml-auto flex-shrink-0">(Click job row/map to re-pin)</span>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4">
                    <Button 
                        type="button" 
                        variant="ghost" 
                        onClick={onCancel}
                        className="text-gray-400 hover:text-white"
                    >
                        Cancel
                    </Button>
                    <Button 
                        type="submit" 
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {isNewJob ? 'Create Job' : 'Save Changes'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default JobEditForm;
