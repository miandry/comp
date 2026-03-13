import { useState, useEffect } from 'react'
import axios from 'axios'
import SummaryCards from '../components/SummaryCards'
import TransactionForm from '../components/TransactionForm'
import TransactionList from '../components/TransactionList'
import SearchFilters from '../components/SearchFilters'

const API_URL = '/api/transactions'

export default function DashboardPage() {
  const [transactions, setTransactions] = useState([])
  const [pagination, setPagination] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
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

  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  useEffect(() => {
    fetchTransactions()
    fetchSummary()
  }, [filters, currentPage])

  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key])
      })
      params.append('page', currentPage)
      params.append('limit', 10)
      
      const response = await axios.get(`${API_URL}?${params}`)
      setTransactions(response.data.data)
      setPagination(response.data.pagination)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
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
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
      return
    }
    try {
      await axios.delete(`${API_URL}/${id}`)
      fetchTransactions()
      fetchSummary()
    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('Erreur lors de la suppression de la transaction')
    }
  }

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEdit = () => {
    setEditingTransaction(null)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      <SummaryCards summary={summary} />
      
      <SearchFilters filters={filters} setFilters={setFilters} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <TransactionForm
            onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
            editingTransaction={editingTransaction}
            onCancelEdit={handleCancelEdit}
          />
        </div>
        
        <div className="lg:col-span-2">
          <TransactionList
            transactions={transactions}
            onEdit={handleEdit}
            onDelete={handleDeleteTransaction}
            loading={loading}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </div>
  )
}
