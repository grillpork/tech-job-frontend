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
        <div className="flex items-center justify-center min-h-screen bg-[#1e1e1e]">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex w-full max-w-4xl">
                {/* background image */}
                <div className="flex-1 p-1 relative hidden lg:block bg-white">
                    <Image
                        src="/login-bg.jpg"
                        alt="Background"
                        width={500}
                        height={500}
                        className="object-cover w-full h-full rounded-l-xl"
                    />
                </div>

                {/*Login Form */}
                <div className="flex-1 p-10 max-w-md mx-auto">
                    <div className="text-left space-y-2 mb-9">
                        <div className="flex items-center mb-4">
                            <span className="text-xl font-bold tracking-tight text-black">MaiDai</span>
                        </div>
                        <h2 className="text-2xl font-normal tracking-tight text-black">Log in to your account</h2>
                        <p className="text-sm text-gray-500">Welcome back! Please enter your details.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">

                        {/* ใส่ Email */}
                        <div>
                            <Label htmlFor="email" className="text-sm font-medium text-black">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="border-t-0 border-l-0 border-r-0 border-b-gray-400 rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-black text-black"
                            />
                        </div>

                        {/* ใส่ password */}
                        <div className="relative">
                            <Label htmlFor="password" className="text-sm font-medium text-black mb-2">Password</Label>
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="border-t-0 border-l-0 border-r-0 border-b-gray-400 rounded-none focus-visible:ring-0 focus-visible:border-b-2 focus-visible:border-black text-black"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 top-6 pr-3 flex items-center text-gray-400 hover:text-gray-900 focus:outline-none"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>

                        {/* Remember and Forgot Password */}
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center">
                                <Checkbox
                                    id="remember"
                                    className="peer h-4 w-4 shrink-0 rounded-sm border border-gray-500 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed data-[state=checked]:bg-black data-[state=checked]:text-black"
                                />
                                <Label htmlFor="remember" className="text-gray-600 ml-2">Remember for 30 days</Label>
                            </div>
                            <a href="#" className="text-sm font-medium text-gray-500  hover:underline hover:text-black">Forgot Password</a>
                        </div>

                        {/* ปุ่ม Login */}
                        <Button type="submit" className="w-full bg-black text-white py-3 rounded-md hover:bg-gray-800 transition-colors duration-200">
                            Log In
                        </Button>
                        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                    </form>
                </div>
            </div>
        </div>
    );
}