import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft, 
  CreditCard,
  AlertCircle,
  Clock
} from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';

function Cart() {
  const { cartItems, updateQuantity, removeItem, cartTotal, clearCart } = useCart();
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const items = Object.values(cartItems);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const now = new Date();
  const isCanteenOpen = true; // For testing: canteen always open

  const platformFee = items.length > 0 ? 20 : 0;
  const total = cartTotal + platformFee;

  const handleCheckout = async () => {
    if (!isCanteenOpen) return;
    setIsProcessing(true);
    setError('');

    try {
      const result = await api.placeOrder({
        studentId: user.id,
        items: items,
        total: total
      });

      if (result.success) {
        updateBalance(user.balance - total);
        clearCart();
        navigate('/student/orders');
      }
    } catch (err) {
      setError(err.message || 'Checkout failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 w-full max-w-[64rem] mx-auto p-4 md:p-8 space-y-8">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/student/menu">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Checkout
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 font-light">
            Review your selection and confirm your order.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.length > 0 ? (
            items.map((item) => (
              <Card key={item.id} className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-16 w-16 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-400 overflow-hidden border border-zinc-100 dark:border-zinc-800">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingBag size={24} />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-zinc-900 dark:text-zinc-50">{item.name}</h4>
                        <p className="text-xs text-zinc-500">{item.category}</p>
                      </div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-50">Rs. {item.price * item.quantity}</p>
                    </div>
                    
                    <div className="flex justify-between items-center mt-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3 bg-zinc-100 dark:bg-zinc-800 rounded-md p-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 rounded shadow-sm"
                            onClick={() => updateQuantity(item, -1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="font-semibold text-sm w-4 text-center">{item.quantity}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            disabled={item.quantity >= item.stock}
                            className="h-7 w-7 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 rounded shadow-sm disabled:opacity-30"
                            onClick={() => updateQuantity(item, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tight pl-1">
                          Stock: {item.stock}
                        </span>
                      </div>
                      
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 size={16} className="mr-1" /> Remove
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
              <ShoppingBag className="h-12 w-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">Your cart is empty</h3>
              <p className="text-zinc-500 dark:text-zinc-400 mb-6">Looks like you haven't added anything yet.</p>
              <Link to="/student/menu">
                <Button className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900">
                  Browse Menu
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-md sticky top-24">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
                <span>Subtotal</span>
                <span>Rs. {cartTotal}</span>
              </div>
              <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
                <span>Platform Fee</span>
                <span>Rs. {platformFee}</span>
              </div>
              <Separator className="bg-zinc-100 dark:bg-zinc-800" />
              <div className="flex justify-between text-lg font-bold text-zinc-900 dark:text-zinc-50">
                <span>Total</span>
                <span>Rs. {total}</span>
              </div>
              
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 rounded-lg p-3 flex gap-3 text-xs text-amber-800 dark:text-amber-400">
                <AlertCircle size={16} className="shrink-0" />
                <p>This amount will be deducted from your NED Wallet balance.</p>
              </div>

              {!isCanteenOpen && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-800 rounded-lg p-3 flex gap-3 text-xs text-red-600 dark:text-red-400">
                  <Clock size={16} className="shrink-0" />
                  <p>Canteen is closed (10 PM - 6 AM). Orders are disabled.</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex gap-3 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle size={16} className="shrink-0" />
                  <p>{error}</p>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                className={`w-full py-6 text-lg font-bold shadow-lg ${isCanteenOpen ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'}`}
                disabled={items.length === 0 || !isCanteenOpen || isProcessing}
                onClick={handleCheckout}
              >
                {isProcessing ? 'Processing...' : !isCanteenOpen ? 'Canteen Closed' : 'Place Order'} 
                <CreditCard className="ml-2 h-5 w-5" />
              </Button>
            </CardFooter>
          </Card>
        </div>

      </div>
    </div>
  );
}

export default Cart;
