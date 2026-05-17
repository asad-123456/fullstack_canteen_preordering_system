import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Search, 
  Wallet, 
  History, 
  ShieldCheck,
  MoreVertical,
  Plus,
  Loader2
} from 'lucide-react';
import { api } from '@/lib/api';

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchStudents = async () => {
    try {
      const res = await api.getAllStudents();
      setStudents(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleResetPassword = async (studentId) => {
    const newPassword = prompt(`Enter new password for student ${studentId}:`);
    if (!newPassword) return;
    
    try {
      await api.adminResetPassword(studentId, newPassword);
      alert('Password reset successfully!');
    } catch (err) {
      alert(err.message || 'Failed to reset password');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Student Management</h2>
          <p className="text-zinc-500 font-light">Manage student accounts, wallet balances, and activity.</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex items-center gap-4">
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
            <Users size={20} className="text-zinc-900 dark:text-zinc-50" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Total</p>
            <p className="text-xl font-black">{students.length}</p>
          </div>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
            <ShieldCheck size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Verified</p>
            <p className="text-xl font-black">100%</p>
          </div>
        </Card>
      </div>

      {/* Search Bar */}
      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input 
            placeholder="Search student name or ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 py-6 border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50"
          />
        </div>
      </Card>

      {/* Students Table */}
      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Student Info</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Department</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-center">Wallet</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-center">Orders</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
                {filteredStudents.length === 0 ? (
                  <tr><td colSpan="5" className="p-4 text-center text-zinc-500">No students found.</td></tr>
                ) : filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-800/20 transition-colors">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">{student.name}</span>
                        <span className="text-xs font-mono text-zinc-400 mt-0.5">{student.id}</span>
                      </div>
                    </td>
                    <td className="p-4 text-zinc-500 font-medium">
                       {student.department}
                    </td>
                    <td className="p-4 text-center">
                       <div className="flex flex-col items-center">
                         <span className="font-black text-zinc-900 dark:text-zinc-100">Rs. {student.balance}</span>
                         <Button variant="link" className="h-auto p-0 text-[10px] font-bold text-zinc-400 hover:text-zinc-900">Adjust Balance</Button>
                       </div>
                    </td>
                    <td className="p-4 text-center font-bold text-zinc-600 dark:text-zinc-400">
                      {student.orders}
                    </td>
                    <td className="p-4 text-right">
                       <div className="flex flex-col items-end gap-2">
                         <Badge 
                          variant="secondary" 
                          className={`
                            ${student.status === 'Active' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : 'bg-red-50 text-red-600 dark:bg-red-950/30'}
                            border-none font-bold text-[9px] uppercase tracking-tighter
                          `}
                         >
                           {student.status}
                         </Badge>
                         <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleResetPassword(student.id)}
                          className="text-[10px] h-7 px-2 border-zinc-200 dark:border-zinc-800"
                         >
                           Reset Password
                         </Button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminStudents;
