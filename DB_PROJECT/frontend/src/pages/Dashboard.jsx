import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  History, 
  Wallet, 
  Clock, 
  Search,
  ChevronRight,
  UtensilsCrossed,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';

function Dashboard() {
  const { user, updateBalance } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [stats, setStats] = useState(null);
  const [popularItems, setPopularItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    const fetchData = async () => {
      if (user?.id) {
        try {
          const statsData = await api.getStudentStats(user.id);
          setStats(statsData);
          
          // Sync AuthContext balance with server data
          if (statsData.balance !== user.balance) {
            updateBalance(statsData.balance);
          }
          
          const menuData = await api.getMenu();
          const popular = menuData.filter(item => item.popular && item.available).slice(0, 4);
          if (popular.length === 0) {
             setPopularItems(menuData.slice(0, 4));
          } else {
             setPopularItems(popular);
          }
        } catch (err) {
          console.error("Failed to fetch dashboard data", err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => clearInterval(timer);
  }, [user?.id]);

  const isCanteenOpen = currentTime.getHours() >= 6 && currentTime.getHours() < 22;

  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-[64rem] mx-auto p-4 md:p-8 space-y-8">
      
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Welcome back, {user?.name || 'Student'}!
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 font-light">
            What are you craving today?
          </p>
        </div>
        <div className="flex gap-2">
          {isCanteenOpen ? (
            <Badge variant="outline" className="px-3 py-1 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50">
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 mr-2"></span>
              Canteen Open
            </Badge>
          ) : (
            <Badge variant="outline" className="px-3 py-1 bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50">
              <span className="flex h-1.5 w-1.5 rounded-full bg-red-500 mr-2"></span>
              Canteen Closed
            </Badge>
          )}
          <Badge variant="outline" className="px-3 py-1 flex gap-1 items-center border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 w-[100px] justify-center">
            <Clock size={14} /> {formattedTime}
          </Badge>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 border-none shadow-md flex flex-col justify-between">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardDescription className="text-zinc-400 dark:text-zinc-500 uppercase text-xs font-bold tracking-wider">
                NED Wallet Balance
              </CardDescription>
              <Wallet size={20} className="text-zinc-400 dark:text-zinc-500" />
            </div>
            <CardTitle className="text-4xl font-extrabold tracking-tight pt-2">
              Rs. {stats?.balance.toLocaleString() || '0'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link to="/student/topup" className="w-full">
              <Button variant="outline" size="sm" className="w-full mt-4 border-zinc-700 hover:bg-zinc-800 hover:text-zinc-50 dark:border-zinc-300 dark:hover:bg-zinc-200 dark:hover:text-zinc-900 bg-transparent transition-colors">
                + Top Up Wallet
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardDescription className="text-zinc-500 dark:text-zinc-400 font-medium">Active Orders</CardDescription>
              <CardTitle className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {String(stats?.activeOrders || 0).padStart(2, '0')}
              </CardTitle>
            </div>
            <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-900 dark:text-zinc-50">
              <UtensilsCrossed size={20} />
            </div>
          </CardHeader>
          <CardContent>
             <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 flex items-center gap-1">
               {stats?.activeOrders > 0 ? (
                 <>
                   <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                   Preparing in kitchen
                 </>
               ) : (
                 "No active orders"
               )}
             </p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardDescription className="text-zinc-500 dark:text-zinc-400 font-medium">Total Spent (This Month)</CardDescription>
              <CardTitle className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Rs. {stats?.monthlySpend.toLocaleString() || '0'}
              </CardTitle>
            </div>
            <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-900 dark:text-zinc-50">
              <History size={20} />
            </div>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
        {/* Main Action Area - Quick Order */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Search size={20} className="text-zinc-400" /> Quick Order
            </h3>
            <Link to="/student/menu">
              <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50">
                View Full Menu <ChevronRight size={16} className="ml-1"/>
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {popularItems.map((item) => (
              <Card key={item.id} className={`bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm transition-all ${isCanteenOpen ? 'hover:border-zinc-300 dark:hover:border-zinc-700 cursor-pointer group' : 'opacity-60 cursor-not-allowed'}`}>
                <Link to={isCanteenOpen ? "/student/menu" : "#"}>
                  <CardContent className="p-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                       {item.image_url && (
                         <img src={item.image_url} alt={item.name} className="h-10 w-10 rounded-lg object-cover border border-zinc-100 dark:border-zinc-800" />
                       )}
                       <span className="font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</span>
                    </div>
                    <Button size="sm" variant="ghost" disabled={!isCanteenOpen} className={`transition-opacity text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 ${isCanteenOpen ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                      {isCanteenOpen ? 'Order' : 'Closed'} <ChevronRight size={16} className="ml-1" />
                    </Button>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        </div>

        {/* Side Info - Recent Activity */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <History size={20} className="text-zinc-400" /> Recent Activity
            </h3>
            <Link to="/student/profile">
              <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50">
                View All
              </Button>
            </Link>
          </div>
          <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm">
            <CardContent className="p-0">
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((act, i) => (
                  <div key={i} className="p-4 flex justify-between items-center text-sm border-b last:border-0 border-zinc-100 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">{act.item}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{act.time}</p>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">Rs. {act.amount}</span>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-zinc-500 text-sm">No recent activity</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
    </div>
  );
}

export default Dashboard;
