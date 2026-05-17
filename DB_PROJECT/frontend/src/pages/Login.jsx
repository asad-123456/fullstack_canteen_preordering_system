import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Utensils, AlertCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    try {
      const result = await api.login({ username: studentId, password, required_role: 'student' })
      if (result.success) {
        login(result.user)
        navigate('/student/dashboard')
      } else {
        setError('Invalid student ID or password')
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="flex justify-center mb-2">
            <Utensils className="h-6 w-6 text-zinc-900 dark:text-zinc-50" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-md flex items-center gap-2 text-sm mb-4">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Student ID / Username</label>
              <Input 
                required
                placeholder="e.g., asad" 
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Password</label>
                <Link to="#" className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <Input 
                required
                type="password" 
                placeholder="Enter your password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button 
              type="submit" 
              className="w-full bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90"
              disabled={isLoading}
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
            <div className="text-sm text-center text-zinc-500 dark:text-zinc-400">
              Don't have an account?{" "}
              <Link to="/Register" className="text-zinc-900 dark:text-zinc-50 hover:underline font-medium">
                Register
              </Link>
            </div>
            <Separator className="my-2 bg-zinc-100 dark:bg-zinc-800" />
            <div className="text-xs text-center text-zinc-400">
              Staff or Management?{" "}
              <Link to="/admin/login" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 underline transition-colors">
                Admin Login
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

export default Login
