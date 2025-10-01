// src/components/JobMap.tsx
import React, { FC, useMemo, useEffect } from 'react';
import { JobLocation } from '@/types/Job';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
// Note: ใช้ URL ของ Leaflet's default icons เพื่อให้แสดงผลได้ทันที

// 🚨 Custom icon for existing jobs
const defaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png', 
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

// 🚨 Custom icon สำหรับ Job ที่กำลังแก้ไข (Pin Mode - สีเหลือง)
const editingIcon = L.divIcon({
    className: 'custom-div-icon bg-yellow-400 rounded-full border-4 border-white shadow-lg',
    html: `<div style="width: 20px; height: 20px; border-radius: 50%; background-color: #FBBF24; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 5px rgba(251, 191, 36, 0.4);">
           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 18s-8-6-8-10a8 8 0 0 1 16 0c0 4-8 10-8 10z"/>
                <circle cx="12" cy="12" r="3"/>
           </svg>
           </div>`,
    iconSize: [30, 42],
    iconAnchor: [15, 42]
});

// 🚨 Custom Icon สำหรับ Job ที่กำลังจะเพิ่ม (New Job Marker - สีเขียว)
const addingIcon = L.divIcon({
    className: 'custom-div-icon bg-green-500 rounded-full border-4 border-white shadow-xl',
    html: `<div style="width: 20px; height: 20px; border-radius: 50%; background-color: #10B981; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.4);">
           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
           </svg>
           </div>`,
    iconSize: [30, 42],
    iconAnchor: [15, 42]
});


interface JobMapProps {
    jobs: JobLocation[];
    editingJobLocation?: JobLocation; // Marker for job being edited
    center: L.LatLngExpression;
    onMapClick: (lat: number, lng: number) => void;
    // 🚨 NEW PROPS:
    isAddingMode?: boolean; // If true, map clicks are listened to for adding
    newJobLocation?: JobLocation | null; // Marker for the location just clicked before form opens
}

// Component ย่อยเพื่อจัดการ Map Events (เช่น Click) และ Center Map
const MapEventsHandler: React.FC<{ center: L.LatLngExpression, onMapClick: (lat: number, lng: number) => void }> = ({ center, onMapClick }) => {
    const map = useMap();
    
    // ตั้ง Center ใหม่เมื่อ Prop center เปลี่ยน
    useEffect(() => {
        map.setView(center, map.getZoom() < 12 ? 12 : map.getZoom());
    }, [center, map]);

    // จัดการ Click Event
    useMapEvents({
        click(e) {
            // เรียก onMapClick เสมอ เพื่อให้ page.tsx จัดการ logic ว่าจะ Pin หรือ Mark
            onMapClick(e.latlng.lat, e.latlng.lng);
        },
    });

    return null;
};


const JobMap: React.FC<JobMapProps> = ({ jobs, editingJobLocation, center, onMapClick, isAddingMode, newJobLocation }) => {
    
    // กรอง Job ที่ไม่เหมือนกับ Job ที่กำลังแก้ไข/เพิ่มใหม่
    const jobLocationsToShow = useMemo(() => {
        // Exclude the currently active marker location from the general list
        return jobs.filter(job => {
            const activeLocation = editingJobLocation || newJobLocation;
            if (!activeLocation) return true;
            
            return !(job.lat === activeLocation.lat && job.lng === activeLocation.lng);
        });
    }, [jobs, editingJobLocation, newJobLocation]);

    // Determine which marker to show for the active action 
    const activeMarkerLocation = editingJobLocation || newJobLocation;
    const activeMarkerIcon = editingJobLocation ? editingIcon : (newJobLocation ? addingIcon : defaultIcon);

    return (
        <MapContainer 
            center={center} 
            zoom={13} 
            scrollWheelZoom={true} 
            className="h-full w-full rounded-lg z-0" 
        >
            <TileLayer
                attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Event Handler: listens for map clicks and centers map */}
            <MapEventsHandler center={center} onMapClick={onMapClick} />

            {/* Marker ของงานอื่นๆ ทั้งหมด */}
            {jobLocationsToShow.map((job, index) => (
                <Marker 
                    key={`job-${index}`} 
                    position={[job.lat, job.lng]} 
                    icon={defaultIcon}
                />
            ))}

            {/* 🚨 Marker สำหรับงานที่กำลังแก้ไข (Editing) หรือ งานที่เพิ่ง Mark (Adding) */}
            {activeMarkerLocation && (
                <Marker 
                    key={`active-job`} 
                    position={[activeMarkerLocation.lat, activeMarkerLocation.lng]} 
                    icon={activeMarkerIcon} 
                />
            )}
        </MapContainer>
    );
};

export default JobMap;
