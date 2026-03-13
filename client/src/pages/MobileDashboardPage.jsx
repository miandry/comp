import { useState, useEffect } from 'react'
import axios from 'axios'
import { Plus, Filter } from 'lucide-react'
import MobileSummaryCards from '../components/mobile/MobileSummaryCards'
import MobileTransactionForm from '../components/mobile/MobileTransactionForm'
import MobileTransactionList from '../components/mobile/MobileTransactionList'
import SearchFilters from '../components/SearchFilters'

const API_URL = '/api/transactions'

export default function MobileDashboardPage() {
  const [transactions, setTransactions] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [summary, setSummary] = useState({
    totalEntrees: 0,
    totalSorties: 0,
    solde: 0,
    totalToday: 0,
    totalMonth: 0
  })
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: '',
    startDate: '',
    endDate: ''
  })
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    setTransactions([])
    setCurrentPage(1)
    setHasMore(true)
    setInitialLoading(true)
    fetchTransactions(1, true)
    fetchSummary()
  }, [filters])

  const fetchTransactions = async (page = currentPage, reset = false) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key])
      })
      params.append('page', page)
      params.append('limit', 5)
      
      const response = await axios.get(`${API_URL}?${params}`)
      const newTransactions = response.data.data
      
      if (reset) {
        setTransactions(newTransactions)
      } else {
        setTransactions(prev => [...prev, ...newTransactions])
      }
      
      setHasMore(response.data.pagination.page < response.data.pagination.totalPages)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
      setInitialLoading(false)
    }
  }

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      const nextPage = currentPage + 1
      setCurrentPage(nextPage)
      fetchTransactions(nextPage, false)
    }
  }

  const fetchSummary = async () => {
    try {
      const response = await axios.get(`${API_URL}/summary`)
      setSummary(response.data)
    } catch (error) {
      console.error('Error fetching summary:', error)
    }
  }

  const handleAddTransaction = async (transaction) => {
    try {
      await axios.post(API_URL, transaction)
      fetchTransactions()
      fetchSummary()
    } catch (error) {
      console.error('Error adding transaction:', error)
      alert('Erreur lors de l\'ajout de la transaction')
    }
  }

  const handleUpdateTransaction = async (id, transaction) => {
    try {
      await axios.put(`${API_URL}/${id}`, transaction)
      setEditingTransaction(null)
      fetchTransactions()
      fetchSummary()
    } catch (error) {
      console.error('Error updating transaction:', error)
      alert('Erreur lors de la modification de la transaction')
    }
  }

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Supprimer cette transaction ?')) {
      return
    }
    try {
      await axios.delete(`${API_URL}/${id}`)
      fetchTransactions()
      fetchSummary()
    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('Erreur lors de la suppression')
    }
  }

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction)
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingTransaction(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 pb-24">
      <MobileSummaryCards summary={summary} />
      
      {/* Sticky Filter Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium shadow-sm transition-all ${
              showFilters 
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-blue-200' 
                : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-blue-300'
            }`}
          >
            <Filter className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            <span>Filtres</span>
            {(filters.search || filters.type || filters.category || filters.startDate || filters.endDate) && (
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>
          
          {transactions.length > 0 && (
            <span className="text-sm text-gray-500 font-medium">
              {transactions.length} transaction{transactions.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Filters Panel with Animation */}
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          showFilters ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 py-4 bg-gradient-to-b from-blue-50/50 to-transparent">
          <SearchFilters filters={filters} setFilters={setFilters} />
        </div>
      </div>
      
      {/* Transaction List */}
      <MobileTransactionList
        transactions={transactions}
        onEdit={handleEdit}
        onDelete={handleDeleteTransaction}
        loading={loading}
        initialLoading={initialLoading}
        hasMore={hasMore}
        onLoadMore={handleLoadMore}
      />

      {/* Floating Action Button with Pulse */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 ring-4 ring-blue-100 animate-pulse-slow"
      >
        <Plus className="w-7 h-7" strokeWidth={2.5} />
      </button>
      
      {/* Add subtle pulse animation */}
      <style jsx>{`
        @keyframes pulse-slow {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>

      {showForm && (
        <MobileTransactionForm
          onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
          editingTransaction={editingTransaction}
          onCancelEdit={handleCancelEdit}
          onClose={() => {
            setShowForm(false)
            setEditingTransaction(null)
          }}
        />
      )}
    </div>
  )
}
