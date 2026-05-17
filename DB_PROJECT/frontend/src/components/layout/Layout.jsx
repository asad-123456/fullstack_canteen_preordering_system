import { useState, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'

function Layout() {
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'))
  const location = useLocation()

  useEffect(() => {
    // Sync state if class changes externally
    setDarkMode(document.documentElement.classList.contains('dark'))
  }, [])

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  const isActive = (path) => location.pathname === path
  const isLoggedIn = location.pathname === '/Dashboard'

  return (
    <div className={`min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 transition-colors duration-300`}>
  
      <header className="border-b border-zinc-300 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">  
        <div className="max-w-[64rem] mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl font-extrabold tracking-tight">
            NED Canteen
          </Link>

          <nav className="flex items-center gap-2">
            {!isLoggedIn && (
              <Link to="/">
                <Button
                  variant={isActive('/') ? 'secondary' : 'ghost'}
                  size="sm"
                  className={isActive('/') ? 'bg-zinc-100 dark:bg-zinc-800' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'}
                >
                  Home
                </Button>
              </Link>
            )}

            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-2" />
            
            <Button 
              variant="outline" 
              size="icon" 
              onClick={toggleDarkMode}
              className="border-zinc-400 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-transparent"
            >
              {darkMode ? '☀️' : '🌙'}
            </Button>

            {isLoggedIn && (
              <Link to="/">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 ml-2 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors bg-transparent"
                >
                  <LogOut size={16} />
                  Logout
                </Button>
              </Link>
            )}
            
          </nav>
        </div>
      </header>
    
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      
      <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 mt-auto">
        <div className="max-w-[64rem] mx-auto px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400 font-light">
          © NEDUET Karachi
        </div>
      </footer>
     
    </div>
  )
}
export default Layout