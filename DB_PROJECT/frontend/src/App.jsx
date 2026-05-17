import React from 'react';
import { Link, Route, Routes, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Utensils, Wallet, ShieldCheck } from 'lucide-react';

import Login from "./pages/Login";
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Layout from './components/layout/Layout';
import Menu from './pages/student/Menu';
import Orders from './pages/student/orders';
import Cart from './pages/student/cart';
import Topup from './pages/student/Topup';
import Profile from './pages/student/profile';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMenu from './pages/admin/AdminMenu';
import AdminOrders from './pages/admin/AdminOrders';
import AdminStudents from './pages/admin/AdminStudents';
import AdminProfile from './pages/admin/AdminProfile';
import AdminReports from './pages/admin/AdminReports';
import StudentLayout from './components/layout/StudentLayout';
import AdminLayout from './components/layout/AdminLayout';

import { CartProvider } from './lib/CartContext';
import { AuthProvider } from './lib/AuthContext';


function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 flex flex-col items-center justify-center p-6 selection:bg-zinc-200 dark:selection:bg-zinc-800">
      
      <div className="max-w-[64rem] w-full space-y-8 flex flex-col items-center mt-12 md:mt-0">
        
        <div className="text-center space-y-4 max-w-[42rem]">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            Order your meals. <br className="hidden sm:inline" />
            <span className="text-zinc-500 dark:text-zinc-400">Skip the queue.</span>
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-normal sm:text-xl sm:leading-8 font-light">
            The official campus canteen portal. Top up your wallet, order ahead, and pick up your food without the wait.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8 w-full sm:w-auto">
          <Link to="/Login" className="w-full sm:w-auto">
            <Button size="lg" className="w-full gap-2 bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90">
              Sign In <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/Register" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100">
              Create Account
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-16 pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <Card className="bg-transparent border-none shadow-none">
            <CardHeader className="px-0">
               <Utensils className="h-6 w-6 mb-2 text-zinc-900 dark:text-zinc-50" />
               <CardTitle className="text-lg">Quick Ordering</CardTitle>
               <CardDescription className="text-zinc-500 dark:text-zinc-400">Browse the daily menu and place orders instantly from your device.</CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="bg-transparent border-none shadow-none">
            <CardHeader className="px-0">
               <Wallet className="h-6 w-6 mb-2 text-zinc-900 dark:text-zinc-50" />
               <CardTitle className="text-lg">Student Wallet</CardTitle>
               <CardDescription className="text-zinc-500 dark:text-zinc-400">Top up your digital balance and track your daily canteen expenses.</CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-transparent border-none shadow-none">
            <CardHeader className="px-0">
               <ShieldCheck className="h-6 w-6 mb-2 text-zinc-900 dark:text-zinc-50" />
               <CardTitle className="text-lg">Verified Access</CardTitle>
               <CardDescription className="text-zinc-500 dark:text-zinc-400">Secure login tied to your official university credentials.</CardDescription>
            </CardHeader>
          </Card>
        </div>

      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Public Routes */}
          <Route element={<Layout/>}>
            <Route path="/" element={<Home/>} />
            <Route path="/Login" element={<Login/>} />
            <Route path="/Register" element={<Register/>} />
          </Route>
            
          {/* Admin Login - Standalone */}
          <Route path="/admin/login" element={<AdminLogin/>} />

          {/* Redirects for common admin paths */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dash" element={<Navigate to="/admin/dashboard" replace />} />

          {/* Student Portal */}
          <Route element={<StudentLayout/>}>
            <Route path="/student/dashboard" element={<Dashboard/>} />
            <Route path="/student/menu" element={<Menu/>} />
            <Route path="/student/orders" element={<Orders/>} />
            <Route path="/student/cart" element={<Cart/>} />
            <Route path="/student/topup" element={<Topup/>} />
            <Route path="/student/profile" element={<Profile/>} />
          </Route>

          {/* Admin Portal */}
          <Route element={<AdminLayout/>}>
            <Route path="/admin/dashboard" element={<AdminDashboard/>} />
            <Route path="/admin/menu" element={<AdminMenu/>} />
            <Route path="/admin/orders" element={<AdminOrders/>} />
            <Route path="/admin/students" element={<AdminStudents/>} />
            <Route path="/admin/reports" element={<AdminReports/>} />
            <Route path="/admin/profile" element={<AdminProfile/>} />
          </Route>

          {/* Catch-all - Redirect to home or 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}

export default App;
