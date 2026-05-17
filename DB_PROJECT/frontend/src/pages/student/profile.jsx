import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { 
  User, 
  Mail, 
  IdCard, 
  Wallet, 
  Settings, 
  LogOut, 
  ChevronRight,
  ShieldCheck,
  Bell,
  History,
  Lock,
  CreditCard,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Password Update State
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordStatus, setPasswordStatus] = useState({ loading: false, error: '', success: '' });

  useEffect(() => {
    const fetchTransactions = async () => {
      if (user?.id) {
        setLoading(true);
        try {
          const data = await api.getTransactions(user.id);
          setTransactions(data);
        } catch (err) {
          console.error("Failed to fetch transactions", err);
        } finally {
          setLoading(false);
        }
      }
    };

    if (activeTab === 'transactions') {
      fetchTransactions();
    }
  }, [user, activeTab]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordStatus({ loading: true, error: '', success: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordStatus({ loading: false, error: 'New passwords do not match', success: '' });
      return;
    }

    try {
      await api.updatePassword({
        username: user.username,
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      setPasswordStatus({ loading: false, error: '', success: 'Password updated successfully!' });
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordStatus({ loading: false, error: err.message || 'Failed to update password', success: '' });
    }
  };

  if (!user) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'personal':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-zinc-400 uppercase">Full Name</p>
                <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                  <User size={16} className="text-zinc-400" />
                  <span>{user.name}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-zinc-400 uppercase">Student ID</p>
                <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                  <IdCard size={16} className="text-zinc-400" />
                  <span>{user.id}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-zinc-400 uppercase">Role</p>
                <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                  <ShieldCheck size={16} className="text-zinc-400" />
                  <span className="capitalize">{user.role}</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'transactions':
        return (
          <div className="space-y-4">
            {loading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="animate-spin text-zinc-400" />
              </div>
            ) : transactions.length > 0 ? (
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800 h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {transactions.map((txn) => (
                  <div key={txn.id} className="py-4 flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-lg ${txn.type === 'Top-up' ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-zinc-100 dark:bg-zinc-800'}`}>
                        {txn.type === 'Top-up' ? <Wallet size={18} className="text-emerald-600 dark:text-emerald-400" /> : <CreditCard size={18} className="text-zinc-600 dark:text-zinc-400" />}
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{txn.description}</p>
                        <p className="text-xs text-zinc-500">{txn.date} • {txn.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${txn.amount.startsWith('+') ? 'text-emerald-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
                        Rs. {txn.amount.replace(/[+-]/, '')}
                      </p>
                      <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{txn.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-zinc-500">
                No transactions found.
              </div>
            )}
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6">
            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Change Password</h4>
              <div className="grid gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-zinc-500">Current Password</p>
                  <Input 
                    type="password" 
                    required
                    value={passwordData.oldPassword}
                    onChange={(e) => setPasswordData({...passwordData, oldPassword: e.target.value})}
                    placeholder="••••••••" 
                    className="bg-zinc-50 dark:bg-zinc-900/50" 
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-zinc-500">New Password</p>
                    <Input 
                      type="password" 
                      required
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      placeholder="••••••••" 
                      className="bg-zinc-50 dark:bg-zinc-900/50" 
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-zinc-500">Confirm Password</p>
                    <Input 
                      type="password" 
                      required
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      placeholder="••••••••" 
                      className="bg-zinc-50 dark:bg-zinc-900/50" 
                    />
                  </div>
                </div>
                
                {passwordStatus.error && (
                  <div className="flex items-center gap-2 text-red-500 text-xs mt-1">
                    <AlertCircle size={14} />
                    <span>{passwordStatus.error}</span>
                  </div>
                )}
                {passwordStatus.success && (
                  <div className="flex items-center gap-2 text-emerald-500 text-xs mt-1">
                    <CheckCircle2 size={14} />
                    <span>{passwordStatus.success}</span>
                  </div>
                )}

                <Button 
                  type="submit"
                  disabled={passwordStatus.loading}
                  className="w-fit mt-2 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900"
                >
                  {passwordStatus.loading ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </form>
            
            <Separator className="bg-zinc-100 dark:bg-zinc-800" />
            
            <div className="flex items-center justify-between opacity-50 cursor-not-allowed">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Two-Factor Authentication</h4>
                <p className="text-xs text-zinc-500">Add an extra layer of security to your account.</p>
              </div>
              <Button disabled variant="outline" className="text-xs border-zinc-200 dark:border-zinc-800">Enable 2FA</Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 w-full max-w-[64rem] mx-auto p-4 md:p-8 space-y-8">
      
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar - Profile Summary */}
        <div className="w-full md:w-1/3 space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
            <div className="h-24 bg-zinc-900 dark:bg-zinc-100 w-full" />
            <div className="px-6 pb-6">
              <div className="relative -mt-12 mb-4">
                <div className="h-24 w-24 rounded-2xl bg-white dark:bg-zinc-900 border-4 border-white dark:border-zinc-900 shadow-md flex items-center justify-center">
                  <User size={48} className="text-zinc-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{user.name}</h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">{user.id}</p>
              
              <div className="mt-4 flex gap-2">
                <Badge variant="secondary" className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-none font-medium">
                  Student
                </Badge>
                <Badge variant="secondary" className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-none font-medium">
                  Verified
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">NED Wallet</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-3xl font-black text-zinc-900 dark:text-zinc-50">Rs. {user.balance}</p>
                  <p className="text-xs text-zinc-500 mt-1">Available Balance</p>
                </div>
                <Wallet className="text-zinc-200 dark:text-zinc-800" size={40} />
              </div>
              <Link to="/student/topup" className="block mt-6">
                <Button className="w-full bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200">
                  Recharge Wallet
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Right Content - Tabs Navigation & Content */}
        <div className="flex-1 space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold">
                    {activeTab === 'personal' && 'Personal Information'}
                    {activeTab === 'transactions' && 'Transaction History'}
                    {activeTab === 'security' && 'Security Settings'}
                  </CardTitle>
                  <CardDescription>
                    {activeTab === 'personal' && 'Your official university credentials'}
                    {activeTab === 'transactions' && 'Your recent wallet activity and purchases'}
                    {activeTab === 'security' && 'Manage your password and account security'}
                  </CardDescription>
                </div>
                <Settings size={20} className="text-zinc-300 dark:text-zinc-700" />
              </div>
            </CardHeader>
            <CardContent>
              {renderContent()}
            </CardContent>
          </Card>

          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-500">Profile Menu</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                <button 
                  onClick={() => setActiveTab('personal')}
                  className={`w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left ${activeTab === 'personal' ? 'bg-zinc-50 dark:bg-zinc-800/40' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${activeTab === 'personal' ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900' : 'bg-zinc-100 dark:bg-zinc-800'}`}>
                      <User size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">Personal Information</p>
                      <p className="text-xs text-zinc-500">Name, roll number, and email</p>
                    </div>
                  </div>
                  {activeTab === 'personal' ? <CheckCircle2 size={18} className="text-zinc-900 dark:text-zinc-100" /> : <ChevronRight size={18} className="text-zinc-400" />}
                </button>

                <button 
                  onClick={() => setActiveTab('transactions')}
                  className={`w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left ${activeTab === 'transactions' ? 'bg-zinc-50 dark:bg-zinc-800/40' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${activeTab === 'transactions' ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900' : 'bg-zinc-100 dark:bg-zinc-800'}`}>
                      <History size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">Transaction History</p>
                      <p className="text-xs text-zinc-500">Wallet top-ups and order payments</p>
                    </div>
                  </div>
                  {activeTab === 'transactions' ? <CheckCircle2 size={18} className="text-zinc-900 dark:text-zinc-100" /> : <ChevronRight size={18} className="text-zinc-400" />}
                </button>

                <button 
                  onClick={() => setActiveTab('security')}
                  className={`w-full p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left ${activeTab === 'security' ? 'bg-zinc-50 dark:bg-zinc-800/40' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${activeTab === 'security' ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900' : 'bg-zinc-100 dark:bg-zinc-800'}`}>
                      <Lock size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">Security & Password</p>
                      <p className="text-xs text-zinc-500">Update password and account safety</p>
                    </div>
                  </div>
                  {activeTab === 'security' ? <CheckCircle2 size={18} className="text-zinc-900 dark:text-zinc-100" /> : <ChevronRight size={18} className="text-zinc-400" />}
                </button>

                <button 
                  onClick={handleLogout}
                  className="w-full p-4 flex items-center justify-between hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 dark:bg-red-950/40 rounded-lg group-hover:bg-red-200 dark:group-hover:bg-red-900/60 transition-colors">
                      <LogOut size={18} className="text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-red-600 dark:text-red-400">Sign Out</p>
                      <p className="text-xs text-red-400 dark:text-red-500/70">Exit your session</p>
                    </div>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}

// Minimal Landmark mock since we need it for department icon
function Landmark({ size, className }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <line x1="3" y1="22" x2="21" y2="22"></line>
      <line x1="6" y1="18" x2="6" y2="11"></line>
      <line x1="10" y1="18" x2="10" y2="11"></line>
      <line x1="14" y1="18" x2="14" y2="11"></line>
      <line x1="18" y1="18" x2="18" y2="11"></line>
      <polygon points="12 2 2 7 22 7 12 2"></polygon>
    </svg>
  );
}

export default Profile;
