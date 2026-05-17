import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  CheckCircle2, 
  ChefHat, 
  Search, 
  Filter,
  MoreHorizontal,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { api } from '@/lib/api';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchOrders = async () => {
    try {
      const res = await api.getAllOrders();
      setOrders(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.updateOrderStatus(id, newStatus);
      fetchOrders();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const filteredOrders = orders.filter(o => filter === 'All' || o.status === filter);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400';
      case 'Preparing': return 'bg-orange-50 text-orange-600 dark:bg-orange-950/30';
      case 'Ready': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30';
      case 'Completed': return 'bg-blue-50 text-blue-600 dark:bg-blue-950/30';
      default: return '';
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
          <h2 className="text-3xl font-bold tracking-tight">Live Orders</h2>
          <p className="text-zinc-500 font-light">Monitor and manage active meal preparations.</p>
        </div>
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700">
          {['All', 'Preparing', 'Ready', 'Completed'].map(f => (
            <Button 
              key={f}
              variant="ghost" 
              size="sm"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-4 ${filter === f ? 'bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-50' : 'text-zinc-500'}`}
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">No orders found matching this filter.</div>
        ) : filteredOrders.map((order) => (
          <Card key={order.id} className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden hover:shadow-md transition-all">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                {/* Order ID & Time */}
                <div className="p-6 border-b md:border-b-0 md:border-r border-zinc-100 dark:border-zinc-800 flex flex-col justify-center min-w-[180px] bg-zinc-50/50 dark:bg-zinc-950/20">
                  <span className="font-mono text-xs font-bold text-zinc-400 uppercase tracking-tighter">Order ID</span>
                  <span className="text-lg font-black text-zinc-900 dark:text-zinc-100">{order.id}</span>
                  <div className="flex items-center gap-1.5 text-zinc-500 text-xs mt-2 font-medium">
                    <Clock size={12} /> {order.time}
                  </div>
                </div>

                {/* Student Info */}
                <div className="p-6 flex-1">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Customer</span>
                    <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{order.student}</span>
                    <span className="text-sm text-zinc-500 font-medium">{order.studentId}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="p-6 flex-[2] border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-800">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Order Items</span>
                  <p className="text-zinc-900 dark:text-zinc-100 font-medium mt-1">{order.items}</p>
                  <p className="text-sm font-black text-zinc-900 dark:text-zinc-50 mt-2">Rs. {order.total}</p>
                </div>

                {/* Actions */}
                <div className="p-6 flex items-center gap-3 bg-zinc-50/30 dark:bg-zinc-950/10">
                   <Badge className={`${getStatusColor(order.status)} border-none px-3 py-1 font-bold text-[10px] uppercase tracking-widest`}>
                     {order.status}
                   </Badge>
                   <div className="flex gap-2 ml-auto">
                     {order.status === 'Preparing' && (
                       <Button size="sm" onClick={() => updateStatus(order.id, 'Ready')} className="bg-emerald-600 text-white hover:bg-emerald-700">
                         Mark Ready
                       </Button>
                     )}
                     {order.status === 'Ready' && (
                       <Button size="sm" onClick={() => updateStatus(order.id, 'Completed')} variant="outline" className="border-zinc-200 dark:border-zinc-800">
                         Complete
                       </Button>
                     )}
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default AdminOrders;
