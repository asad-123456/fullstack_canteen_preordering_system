import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'

function AdminLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await api.login({ username, password, required_role: 'admin' })
      if (response.success) {
        login(response.user)
        navigate('/admin/dashboard')
      } else {
        setError('Unauthorized access. Admin only.')
      }
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
      <Card className="w-full max-w-md border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl">
        
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-zinc-900 dark:bg-zinc-50 rounded-xl">
              <ShieldAlert className="h-6 w-6 text-zinc-50 dark:text-zinc-900" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Staff Portal</CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Administrative access for canteen management
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg font-medium">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Admin Username</label>
              <Input 
                required
                type="text"
                placeholder="Enter username" 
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
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button disabled={loading} type="submit" className="w-full bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90 shadow-md">
              {loading ? <Loader2 className="animate-spin mr-2" /> : 'Secure Login'}
            </Button>
            <Link to="/Login" className="flex items-center justify-center text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 transition-colors gap-2">
              <ArrowLeft size={14} /> Back to Student Login
            </Link>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

export default AdminLogin