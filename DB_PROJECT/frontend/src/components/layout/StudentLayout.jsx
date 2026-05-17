import { useState, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Wallet, ShoppingBag, User, LayoutGrid, Coffee, History } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import { useCart } from '@/lib/CartContext'

function StudentLayout() {
  const { user } = useAuth()
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'))
  const { cartCount } = useCart()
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

  // Navigation items for the student portal
  const navItems = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutGrid },
    { name: 'Menu', path: '/student/menu', icon: Coffee },
    { name: 'Orders', path: '/student/orders', icon: History },
  ]

  return (
    <div className={`min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 transition-colors duration-300`}>
  
      {/* Elevated Glassmorphism Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">  
        <div className="max-w-[64rem] mx-auto px-4 py-3 flex justify-between items-center">
          
          {/* Brand */}
          <Link to="/student/dashboard" className="text-xl font-bold tracking-tight hidden sm:block">
            NED Canteen
          </Link>

          {/* Center Navigation - Sleek pill styling for active states */}
          <nav className="flex items-center gap-1 sm:gap-2 bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-full border border-zinc-200 dark:border-zinc-800">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link key={item.name} to={item.path}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`rounded-full px-4 flex items-center gap-2 transition-all ${
                      isActive(item.path) 
                        ? 'bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-50' 
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 hover:bg-transparent'
                    }`}
                  >
                    <Icon size={16} />
                    <span className="hidden md:inline">{item.name}</span>
                  </Button>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            
            <Link to="/student/topup" className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
              <Wallet size={14} className="text-zinc-500 dark:text-zinc-400" />
              <span>Rs. {user?.balance?.toLocaleString() || '0'}</span>
            </Link>

            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 hidden sm:block" />

            {/* Cart Button with Notification Badge */}
            <Link to="/student/cart">
              <Button variant="outline" size="icon" className="relative border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-transparent rounded-full">
                <ShoppingBag size={18} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-zinc-900">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>

            <Button variant="outline" size="icon" onClick={toggleDarkMode} className="border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-transparent rounded-full hidden sm:flex">
              {darkMode ? '☀️' : '🌙'}
            </Button>

            <Link to="/student/profile">
              <Button variant="outline" size="icon" className="border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-transparent rounded-full">
                <User size={18} />
              </Button>
            </Link>

          </div>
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
export default StudentLayout