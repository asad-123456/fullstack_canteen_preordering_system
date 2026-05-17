import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  ArrowUpRight, 
  MoreHorizontal,
  Plus,
  Loader2,
  PieChart as PieIcon,
  BarChart as BarIcon
} from 'lucide-react';
import { 
  LineChart,
  Line,
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { api } from '@/lib/api';
import { Link } from 'react-router-dom';

const CHART_STYLES = `
  .recharts-cartesian-grid-horizontal line,
  .recharts-cartesian-grid-vertical line {
    stroke: var(--grid-color);
  }
  .recharts-text {
    fill: var(--text-color);
  }
  .recharts-legend-item-text {
    color: var(--text-color) !important;
  }
  .recharts-default-tooltip {
    background-color: var(--tooltip-bg) !important;
    border: 1px solid var(--grid-color) !important;
  }
  .recharts-dot {
    stroke: var(--line-color);
    stroke-width: 2;
    fill: var(--tooltip-bg);
  }
`;

function AdminDashboard() {
  const [data, setData] = useState({ stats: [], recentOrders: [], revenueData: [], categoryData: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.getAdminDashboard();
        
        setData({
          stats: res.stats || [],
          recentOrders: res.recentOrders || [],
          revenueData: res.revenueData || [],
          categoryData: res.categoryData || []
        });
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const COLORS = ['#0ea5e9', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
  const DARK_COLORS = ['#38bdf8', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'];

  const isDark = document.documentElement.classList.contains('dark');
  const chartColors = isDark ? DARK_COLORS : COLORS;
  const gridColor = isDark ? '#27272a' : '#e4e4e7';
  const textColor = isDark ? '#a1a1aa' : '#71717a';
  const tooltipBg = isDark ? '#18181b' : '#ffffff';

  const iconMap = {
    TrendingUp: TrendingUp,
    Clock: Clock,
    Users: Users
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="admin-dashboard space-y-8 animate-in fade-in duration-500">
      <style>{`
        .admin-dashboard {
          --grid-color: ${gridColor};
          --text-color: ${textColor};
          --tooltip-bg: ${tooltipBg};
          --line-color: ${isDark ? '#f4f4f5' : '#18181b'};
        }
        ${CHART_STYLES}
      `}</style>
      
      {/* ... rest of header and stats ... */}

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-2">
            <TrendingUp size={18} className="text-zinc-500" />
            <div>
              <CardTitle className="text-lg font-bold">Revenue Trend</CardTitle>
              <CardDescription>Daily revenue for the last 7 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%" key={`rev-${data.revenueData.length}`}>
              <LineChart data={data.revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: textColor, fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: textColor, fontSize: 12}} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderRadius: '12px', 
                    border: '1px solid ' + gridColor, 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    color: isDark ? '#f4f4f5' : '#18181b'
                  }}
                  itemStyle={{ color: isDark ? '#f4f4f5' : '#18181b' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke={isDark ? '#f4f4f5' : '#18181b'} 
                  strokeWidth={3}
                  dot={{ r: 4, fill: isDark ? '#f4f4f5' : '#18181b', strokeWidth: 2, stroke: tooltipBg }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-2">
            <PieIcon size={18} className="text-zinc-500" />
            <div>
              <CardTitle className="text-lg font-bold">Order Distribution</CardTitle>
              <CardDescription>Orders by category</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%" key={`cat-${data.categoryData.length}`}>
              <PieChart>
                <Pie
                  data={data.categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data.categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderRadius: '12px', 
                    border: '1px solid ' + gridColor, 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    color: isDark ? '#f4f4f5' : '#18181b'
                  }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Orders Table */}
        <Card className="lg:col-span-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold">Recent Orders</CardTitle>
              <CardDescription>Real-time order tracking</CardDescription>
            </div>
            <Link to="/admin/orders">
              <Button variant="outline" size="sm" className="rounded-lg gap-2">
                View All <ArrowUpRight size={14} />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800">
                    <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Order ID</th>
                    <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Student</th>
                    <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Items</th>
                    <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Status</th>
                    <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer">
                      <td className="p-4 font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">{order.id}</td>
                      <td className="p-4 font-medium text-zinc-900 dark:text-zinc-100">{order.student}</td>
                      <td className="p-4 text-zinc-500 truncate max-w-[150px]">{order.item}</td>
                      <td className="p-4">
                        <Badge 
                          variant="secondary" 
                          className={`
                            ${order.status === 'Preparing' ? 'bg-orange-50 text-orange-600 dark:bg-orange-950/30' : ''}
                            ${order.status === 'Ready' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' : ''}
                            ${order.status === 'Completed' ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800' : ''}
                            border-none font-bold text-[10px] uppercase
                          `}
                        >
                          {order.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-bold text-zinc-900 dark:text-zinc-50">{order.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Top Selling Items (Static for now as it's not in requested backend endpoints) */}
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Top Selling</CardTitle>
            <CardDescription>Most popular items this week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { name: 'Chicken Biryani', sales: '142 sales', progress: 'w-[90%]' },
              { name: 'Zinger Burger', sales: '98 sales', progress: 'w-[65%]' },
              { name: 'Tikka Sandwich', sales: '45 sales', progress: 'w-[30%]' },
            ].map((item) => (
              <div key={item.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{item.name}</span>
                  <span className="text-zinc-500">{item.sales}</span>
                </div>
                <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div className={`h-full bg-zinc-900 dark:bg-zinc-50 rounded-full ${item.progress}`} />
                </div>
              </div>
            ))}
          </CardContent>
          <CardFooter className="pt-0">
             <Link to="/admin/menu" className="w-full">
               <Button variant="ghost" className="w-full text-zinc-500 text-xs font-bold uppercase tracking-widest gap-2">
                 Full Inventory Report <MoreHorizontal size={14} />
               </Button>
             </Link>
          </CardFooter>
        </Card>

      </div>
    </div>
  );
}

export default AdminDashboard;
