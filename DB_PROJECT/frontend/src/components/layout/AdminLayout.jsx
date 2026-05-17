import { useState, useEffect } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  LayoutDashboard, 
  Utensils, 
  ClipboardList, 
  Users, 
  LogOut,
  Bell,
  Search,
  Menu as MenuIcon,
  X,
  FileText,
  Sun,
  Moon
} from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'

function AdminLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'))
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const toggleDarkMode = () => setDarkMode(!darkMode)

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manage Menu', path: '/admin/menu', icon: Utensils },
    { name: 'Live Orders', path: '/admin/orders', icon: ClipboardList },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Reports', path: '/admin/reports', icon: FileText },
    { name: 'Settings', path: '/admin/profile', icon: Bell },
  ]

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col md:flex-row text-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 sticky top-0 h-screen">
        <div className="p-6">
          <Link to="/admin/dashboard" className="text-xl font-bold tracking-tighter flex items-center gap-2">
            <div className="p-1.5 bg-zinc-900 dark:bg-zinc-50 rounded-lg">
              <Utensils size={18} className="text-zinc-50 dark:text-zinc-900" />
            </div>
            <span>NED Admin</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.name} to={item.path}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start gap-3 px-3 py-6 rounded-xl transition-all ${
                    isActive(item.path) 
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 font-bold' 
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50'
                  }`}
                >
                  <Icon size={20} />
                  {item.name}
                </Button>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-zinc-100 dark:border-zinc-800 space-y-2">
          <Button 
            variant="ghost" 
            onClick={toggleDarkMode}
            className="w-full justify-start gap-3 px-3 py-6 rounded-xl transition-all text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </Button>
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 px-3 py-6 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 p-4 flex items-center justify-between sticky top-0 z-50">
        <Link to="/admin/dashboard" className="font-bold tracking-tighter">NED Admin</Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <MenuIcon />}
          </Button>
        </div>
      </header>

      {/* Mobile Nav Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white dark:bg-zinc-950 pt-20 px-4">
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link key={item.name} to={item.path} onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start py-6 text-lg">{item.name}</Button>
              </Link>
            ))}
            <Separator className="my-2" />
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="w-full justify-start py-6 text-lg text-red-500"
            >
              Sign Out
            </Button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar for desktop */}
        <div className="hidden md:flex h-16 items-center justify-between px-8 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
           <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input 
                placeholder="Search orders, students..." 
                className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 border-none rounded-full text-sm outline-none text-zinc-900 dark:text-zinc-100"
              />
           </div>
           <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <Bell size={20} className="text-zinc-500" />
                <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-orange-500 rounded-full border-2 border-white dark:border-zinc-900" />
              </Button>
              <div className="h-8 w-8 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 flex items-center justify-center font-bold text-xs">
                AD
              </div>
           </div>
        </div>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
      
    </div>
  )
}

export default AdminLayout