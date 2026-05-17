import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Wallet, ArrowLeft, CreditCard, Landmark, QrCode, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';

function Topup() {
  const navigate = useNavigate();
  const { user, updateBalance } = useAuth();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('card');
  const [step, setStep] = useState('input'); // input, processing, success
  const [error, setError] = useState('');

  const quickAmounts = [100, 200, 500, 1000, 2000];

  const handleTopup = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    
    setError('');
    setStep('processing');
    
    try {
      const result = await api.topupWallet(user.id, parseFloat(amount));
      if (result.success) {
        updateBalance(result.newBalance);
        setStep('success');
      }
    } catch (err) {
      setError(err.message || 'Transaction failed. Please try again.');
      setStep('input');
    }
  };

  if (step === 'success') {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center p-8 space-y-6 border-zinc-200 dark:border-zinc-800 shadow-xl animate-in zoom-in duration-300">
          <div className="flex justify-center">
            <div className="h-20 w-20 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
              <CheckCircle2 size={48} />
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold">Top Up Successful!</CardTitle>
            <CardDescription className="text-lg">
              Rs. {amount} has been added to your NED Wallet.
            </CardDescription>
            <p className="text-sm font-medium text-emerald-600">New Balance: Rs. {user.balance}</p>
          </div>
          <Button 
            className="w-full bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
            onClick={() => navigate('/student/dashboard')}
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-[42rem] mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Recharge Wallet
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 font-light">
            Add funds to your digital balance instantly.
          </p>
        </div>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm bg-white dark:bg-zinc-900">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Wallet className="text-zinc-500" size={20} /> Select Amount
          </CardTitle>
          <CardDescription>Enter a custom amount or pick a quick recharge option. (Max Limit: 10,000 PKR)</CardDescription>
        </CardHeader>
        
        <form onSubmit={handleTopup}>
          <CardContent className="space-y-8">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-md flex items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
            
            {/* Quick Select */}
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((amt) => (
                <Badge
                  key={amt}
                  variant={amount === amt.toString() ? 'default' : 'outline'}
                  className={`cursor-pointer px-4 py-2 text-sm transition-all ${
                    amount === amt.toString() 
                      ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 scale-105' 
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                  onClick={() => setAmount(amt.toString())}
                >
                  Rs. {amt}
                </Badge>
              ))}
            </div>

            {/* Custom Input */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Custom Amount (PKR)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-zinc-400">Rs.</span>
                <Input 
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-12 py-7 text-2xl font-bold border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <label className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Payment Method (Pseudo)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'card', name: 'Credit Card', icon: CreditCard },
                  { id: 'bank', name: 'Bank Transfer', icon: Landmark },
                  { id: 'qr', name: 'EasyPaisa/JazzCash', icon: QrCode },
                ].map((m) => (
                  <div 
                    key={m.id}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer gap-2 ${
                      method === m.id 
                        ? 'border-zinc-900 dark:border-zinc-50 bg-zinc-50 dark:bg-zinc-800' 
                        : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700'
                    }`}
                    onClick={() => setMethod(m.id)}
                  >
                    <m.icon size={24} className={method === m.id ? 'text-zinc-900 dark:text-zinc-50' : 'text-zinc-400'} />
                    <span className={`text-xs font-bold ${method === m.id ? 'text-zinc-900 dark:text-zinc-50' : 'text-zinc-500'}`}>
                      {m.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>

          <CardFooter>
            <Button 
              type="submit" 
              size="lg"
              className="w-full py-8 text-xl font-bold bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90 shadow-xl"
              disabled={step === 'processing' || !amount}
            >
              {step === 'processing' ? 'Processing Transaction...' : 'Confirm Recharge'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Security Note */}
      <div className="text-center text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-2">
        <Landmark size={14} /> This is a pseudo payment portal for testing purposes.
      </div>
    </div>
  );
}

export default Topup;
