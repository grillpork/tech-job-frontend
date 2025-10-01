"use client"

import api from '@/lib/api';
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from 'next/navigation';


export default function LoginPage() {
const [email, setEmail] = useState('admin@example.com')
const [password, setPassword] = useState('AdminPassword123!')
const [error, setError] = useState('');
const router = useRouter();
const [showPassword, setShowPassword] = useState(false)

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  try {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('accessToken', response.data.accessToken);

    // ดึงข้อมูลโปรไฟล์ทันทีเพื่อเช็ค role
    const meResponse = await api.get('/users/me');
    const userRole = meResponse.data.role;

    // ตรวจสอบ role แล้วส่งไปที่หน้าที่ถูกต้อง
    if (userRole === 'admin') {
      router.push('/admin/dashboard');
    } else {
      router.push('/employee');
    }

  } catch (err) {
    setError('Invalid email or password');
    console.error(err);
  }
};

return (
    <div className="flex items-center justify-center min-h-screen">
      <form onSubmit={handleLogin} className="space-y-4 w-96 p-8 border rounded-lg">
        <h1 className="text-2xl font-bold">Login</h1>
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" className="w-full">Login</Button>
        {error && <p className="text-red-500">{error}</p>}
      </form>
    </div>
  );
}