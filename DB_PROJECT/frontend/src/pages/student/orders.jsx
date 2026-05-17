import React, { useState, useEffect } from 'react';
import { History, Loader2, Package, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (user?.id) {
        try {
          const data = await api.getStudentOrders(user.id);
          setOrders(data);
        } catch (err) {
          console.error("Failed to fetch orders", err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchOrders();
    // Poll every 30 seconds to see if status changed to Completed
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [user]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-[64rem] mx-auto p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Your Orders
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 font-light">
          Track your active and past meal orders. (Orders auto-complete after 10 mins)
        </p>
      </div>

      {orders.length > 0 ? (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${order.status === 'Completed' ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' : 'bg-orange-50 dark:bg-orange-950/30 text-orange-600'}`}>
                    {order.status === 'Completed' ? <CheckCircle2 size={24} /> : <Clock size={24} className="animate-pulse" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{order.id}</span>
                      <Badge variant="outline" className={order.status === 'Completed' ? 'border-emerald-200 text-emerald-700 bg-emerald-50' : 'border-orange-200 text-orange-700 bg-orange-50'}>
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-500 mt-1">{order.date}</p>
                  </div>
                </div>
                <div className="text-right sm:text-right">
                  <p className="text-lg font-black text-zinc-900 dark:text-zinc-50">Rs. {order.total}</p>
                  <p className="text-xs text-zinc-400">Total Amount Paid</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          <History className="h-12 w-12 text-zinc-300 dark:text-zinc-700 mb-4" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">No orders yet</h3>
          <p className="text-zinc-500 dark:text-zinc-400">Your order history will appear here once you make a purchase.</p>
        </div>
      )}
    </div>
  );
}

export default Orders;
