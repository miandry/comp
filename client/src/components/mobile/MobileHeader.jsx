import { Wallet, LayoutDashboard, BarChart3, Menu, X, User, Users, LogOut } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function MobileHeader({ currentPage, onPageChange }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout, isAdmin } = useAuth()

  const handlePageChange = (page) => {
    onPageChange(page)
    setMenuOpen(false)
  }

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
  }

  return (
    <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 shadow-xl sticky top-0 z-50">
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Comptabilité</h1>
              <p className="text-xs text-blue-100">{user?.username}</p>
            </div>
          </div>
          
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2.5 text-white hover:bg-white/20 rounded-xl transition-all active:scale-90 backdrop-blur-sm"
          >
            {menuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Animated Menu */}
        <div 
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            menuOpen ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'
          }`}
        >
          <nav className="space-y-2">
            <button
              onClick={() => handlePageChange('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all transform ${
                currentPage === 'dashboard'
                  ? 'bg-white text-blue-700 shadow-lg scale-105'
                  : 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
              {currentPage === 'dashboard' && (
                <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
              )}
            </button>
            <button
              onClick={() => handlePageChange('rapport')}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all transform ${
                currentPage === 'rapport'
                  ? 'bg-white text-blue-700 shadow-lg scale-105'
                  : 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span>Rapports</span>
              {currentPage === 'rapport' && (
                <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
              )}
            </button>
            
            {isAdmin && (
              <button
                onClick={() => handlePageChange('users')}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all transform ${
                  currentPage === 'users'
                    ? 'bg-white text-blue-700 shadow-lg scale-105'
                    : 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm'
                }`}
              >
                <Users className="w-5 h-5" />
                <span>Utilisateurs</span>
                {currentPage === 'users' && (
                  <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
                )}
              </button>
            )}
            
            <button
              onClick={() => handlePageChange('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all transform ${
                currentPage === 'profile'
                  ? 'bg-white text-blue-700 shadow-lg scale-105'
                  : 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm'
              }`}
            >
              <User className="w-5 h-5" />
              <span>Mon Profil</span>
              {currentPage === 'profile' && (
                <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
              )}
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium bg-red-500/20 text-white hover:bg-red-500/30 backdrop-blur-sm transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span>Déconnexion</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
