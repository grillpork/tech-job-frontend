// lib/api.ts
import axios from 'axios';

// 🚨 1. สร้าง Instance ของ Axios
const api = axios.create({
  // กำหนด Base URL ของ Backend
  // ทุกๆ การเรียก api.get('/users/me') จะถูกแปลงเป็น 
  // 'https://tech-job-final-backend.onrender.com/api/users/me'
  baseURL: 'https://tech-job-final-backend.onrender.com/api', 
});

// 🚨 2. Interceptor: ทำงานก่อนทุกๆ Request ถูกส่งออกไป
api.interceptors.request.use(
  (config) => {
    // ดึง token มาจาก localStorage
    const token = localStorage.getItem('accessToken');
    
    // ตรวจสอบว่ามี token และ Header ไม่ได้ถูกกำหนดไปก่อน
    if (token) {
      // 🚨 แนบ Access Token ไปใน Header 'Authorization' 
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    // จัดการกับ Error ก่อนส่ง Request
    return Promise.reject(error);
  }
);

// 🚨 3. Interceptor (ทางเลือก): จัดการ Response Error 
// คุณสามารถเพิ่ม Interceptor สำหรับ Response เพื่อจัดการ Error 401 (Unauthorized) 
// ได้ในที่เดียว เช่น หาก Token หมดอายุ

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // หากได้รับ Response 401 (Unauthorized)
        if (error.response && error.response.status === 401) {
            // ลบ Token ที่หมดอายุออก
            localStorage.removeItem('accessToken');
            
            // 🚨 คุณอาจจะต้องเรียกใช้ window.location.href เพื่อ redirect ไปหน้า Login
            // เนื่องจาก Interceptor ไม่สามารถใช้ useRouter ของ Next.js ได้โดยตรง
            // window.location.href = '/login'; 
        }
        return Promise.reject(error);
    }
);


export default api;