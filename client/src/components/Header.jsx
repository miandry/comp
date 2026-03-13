import { Wallet, LayoutDashboard, BarChart3, User, Users, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Header({ currentPage, onPageChange }) {
  const { user, logout, isAdmin } = useAuth()

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Wallet className="w-8 h-8 text-white" />
            <h1 className="text-2xl font-bold text-white">Comptabilité Simple</h1>
          </div>
          
          <nav className="flex items-center gap-2">
            <button
              onClick={() => onPageChange('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                currentPage === 'dashboard'
                  ? 'bg-white text-blue-600'
                  : 'text-white hover:bg-blue-500'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </button>
            <button
              onClick={() => onPageChange('rapport')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                currentPage === 'rapport'
                  ? 'bg-white text-blue-600'
                  : 'text-white hover:bg-blue-500'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Rapports
            </button>
            
            <div className="ml-4 border-l border-blue-500 pl-4 flex items-center gap-2">
              {isAdmin && (
                <button
                  onClick={() => onPageChange('users')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 'users'
                      ? 'bg-white text-blue-600'
                      : 'text-white hover:bg-blue-500'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  Utilisateurs
                </button>
              )}
              
              <button
                onClick={() => onPageChange('profile')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'profile'
                    ? 'bg-white text-blue-600'
                    : 'text-white hover:bg-blue-500'
                }`}
              >
                <User className="w-5 h-5" />
                {user?.username}
              </button>
              
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white hover:bg-red-500 transition-colors"
                title="Déconnexion"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
