import axios from 'axios';

const api = axios.create({
  baseURL: 'https://tech-job-final-backend.onrender.com/api', // URL ของ Backend ของคุณ
});

// Interceptor: สิ่งนี้จะทำงานก่อนทุก Request
api.interceptors.request.use(
  (config) => {
    // ดึง token มาจาก localStorage
    const token = localStorage.getItem('accessToken');
    if (token) {
      // ถ้ามี token ให้แนบไปใน Header
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api; 