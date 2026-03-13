import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Calendar, PieChart as PieChartIcon } from 'lucide-react'

const API_URL = '/api/transactions'

const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

export default function RapportPage() {
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState({
    totalEntrees: 0,
    totalSorties: 0,
    solde: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [transactionsRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}?limit=1000`),
        axios.get(`${API_URL}/summary`)
      ])
      // Handle paginated response structure
      const transactionsData = transactionsRes.data.data || transactionsRes.data
      setTransactions(transactionsData)
      setSummary(summaryRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getMonthlyData = () => {
    const monthlyMap = {}
    
    transactions.forEach(t => {
      const date = new Date(t.date_operation)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { month: monthKey, entrees: 0, sorties: 0 }
      }
      
      if (t.type === 'entree') {
        monthlyMap[monthKey].entrees += t.amount
      } else {
        monthlyMap[monthKey].sorties += t.amount
      }
    })

    return Object.values(monthlyMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(item => ({
        ...item,
        month: new Date(item.month + '-01').toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
      }))
  }

  const getCategoryData = () => {
    const categoryMap = {}
    
    transactions.forEach(t => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = { category: t.category, entrees: 0, sorties: 0, total: 0 }
      }
      
      if (t.type === 'entree') {
        categoryMap[t.category].entrees += t.amount
      } else {
        categoryMap[t.category].sorties += t.amount
      }
      categoryMap[t.category].total += t.amount
    })

    return Object.values(categoryMap).sort((a, b) => b.total - a.total)
  }

  const getEntreesVsSorties = () => {
    return [
      { name: 'Entrées', value: summary.totalEntrees },
      { name: 'Sorties', value: summary.totalSorties }
    ]
  }

  const getEvolutionSolde = () => {
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(a.date_operation) - new Date(b.date_operation)
    )

    let solde = 0
    const evolution = []

    sortedTransactions.forEach(t => {
      if (t.type === 'entree') {
        solde += t.amount
      } else {
        solde -= t.amount
      }
      
      evolution.push({
        date: new Date(t.date_operation).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
        solde: solde
      })
    })

    return evolution.filter((item, index) => index % Math.ceil(evolution.length / 20) === 0 || index === evolution.length - 1)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des rapports...</p>
        </div>
      </div>
    )
  }

  const monthlyData = getMonthlyData()
  const categoryData = getCategoryData()
  const entreesVsSorties = getEntreesVsSorties()
  const evolutionSolde = getEvolutionSolde()

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total Entrées</h3>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalEntrees)}</p>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total Sorties</h3>
            <TrendingDown className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.totalSorties)}</p>
        </div>

        <div className={`bg-gradient-to-br ${summary.solde >= 0 ? 'from-blue-50 to-blue-100 border-blue-200' : 'from-orange-50 to-orange-100 border-orange-200'} border-2 rounded-xl p-6`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Solde Net</h3>
            <Calendar className="w-5 h-5 text-blue-600" />
          </div>
          <p className={`text-2xl font-bold ${summary.solde >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
            {formatCurrency(summary.solde)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-blue-600" />
            Répartition Entrées vs Sorties
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={entreesVsSorties}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {entreesVsSorties.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Évolution du Solde</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={evolutionSolde}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Line type="monotone" dataKey="solde" stroke="#3b82f6" strokeWidth={2} name="Solde" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Entrées et Sorties par Mois</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            <Bar dataKey="entrees" fill="#10b981" name="Entrées" />
            <Bar dataKey="sorties" fill="#ef4444" name="Sorties" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Analyse par Catégorie</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={categoryData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
            <YAxis dataKey="category" type="category" width={120} />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            <Bar dataKey="entrees" fill="#10b981" name="Entrées" />
            <Bar dataKey="sorties" fill="#ef4444" name="Sorties" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Catégories par Volume</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Entrées</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Sorties</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {categoryData.map((cat, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                      {cat.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-green-600 font-semibold">
                    {formatCurrency(cat.entrees)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-red-600 font-semibold">
                    {formatCurrency(cat.sorties)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900 font-bold">
                    {formatCurrency(cat.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
