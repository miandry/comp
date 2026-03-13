import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import Header from './components/Header'
import MobileHeader from './components/mobile/MobileHeader'
import DashboardPage from './pages/DashboardPage'
import MobileDashboardPage from './pages/MobileDashboardPage'
import RapportPage from './pages/RapportPage'
import MobileRapportPage from './pages/MobileRapportPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import UsersPage from './pages/UsersPage'
import useIsMobile from './hooks/useIsMobile'
import { Loader } from 'lucide-react'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const { isAuthenticated, loading } = useAuth()
  const isMobile = useIsMobile()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return isMobile ? <MobileDashboardPage /> : <DashboardPage />
      case 'rapport':
        return isMobile ? <MobileRapportPage /> : <RapportPage />
      case 'profile':
        return <ProfilePage />
      case 'users':
        return <UsersPage />
      default:
        return isMobile ? <MobileDashboardPage /> : <DashboardPage />
    }
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <MobileHeader currentPage={currentPage} onPageChange={setCurrentPage} />
        
        <main>
          {renderPage()}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage={currentPage} onPageChange={setCurrentPage} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderPage()}
      </main>
    </div>
  )
}

export default App
