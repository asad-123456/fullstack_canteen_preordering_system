import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShieldCheck, UserPlus, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    // Pattern validation: AAXXXXX (e.g. CS24082)
    const pattern = /^[A-Z]{2}\d{5}$/i;
    if (!pattern.test(username)) {
      setError('Seat Number must follow the pattern AAXXXXX (e.g. CS24082, EL24078)');
      return;
    }

    setIsLoading(true);

    try {
      const result = await api.register({ name, username, password });
      if (result.success) {
        navigate('/Login');
      } else {
        setError('Registration failed. Username might already exist.');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row w-full">
      <div className="hidden md:flex w-1/2 p-12 flex-col justify-center items-start border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50">
        <div className="max-w-lg">
          <h2 className="text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
            Join the Club.
          </h2>
          <p className="text-xl text-zinc-500 dark:text-zinc-400 font-light">
            Create your account to start ordering meals and skip the long NED canteen queues.
          </p>
          <div className="mt-8 inline-flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-4 py-2 rounded-full text-zinc-900 dark:text-zinc-300 font-medium shadow-sm">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-sm">Authorized NED Student Access</span>
          </div>
        </div>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-6 bg-white dark:bg-zinc-950">
        <Card className="w-full max-w-md border-none shadow-none bg-transparent">
          <CardHeader className="space-y-1 px-0">
            <div className="flex items-center gap-2 mb-2">
               <UserPlus className="h-6 w-6 text-zinc-900 dark:text-zinc-50" />
               <CardTitle className="text-2xl font-bold tracking-tight">Register</CardTitle>
            </div>
            <CardDescription className="text-zinc-500 dark:text-zinc-400">
              Enter your details below to create your campus account
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleRegister}>
            <CardContent className="space-y-4 px-0">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-md flex items-center gap-2 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Full Name</label>
                <Input 
                  required
                  placeholder="e.g., John Doe" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Seat Number (Student ID)</label>
                <Input 
                  required
                  placeholder="e.g., CS24082" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Password</label>
                <Input 
                  required
                  type="password" 
                  placeholder="Create a password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                />
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 px-0 pt-4">
              <Button 
                type="submit" 
                className="w-full bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90 shadow-sm"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
              <p className="text-sm text-center text-zinc-500 dark:text-zinc-400">
                Already have an account?{' '}
                <Link to="/Login" className="text-zinc-900 dark:text-zinc-50 hover:underline font-medium">
                  Sign In
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default Register;
