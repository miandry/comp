import { useState, useEffect } from 'react'
import axios from 'axios'
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Calendar, Loader } from 'lucide-react'

const API_URL = '/api/transactions'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']

export default function MobileRapportPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    totalEntrees: 0,
    totalSorties: 0,
    solde: 0
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [transactionsRes, summaryRes] = await Promise.all([
        axios.get(API_URL),
        axios.get(`${API_URL}/summary`)
      ])
      setTransactions(transactionsRes.data.data || transactionsRes.data)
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

  const getCategoryData = () => {
    const categoryTotals = {}
    transactions.forEach(t => {
      if (!categoryTotals[t.category]) {
        categoryTotals[t.category] = { entrees: 0, sorties: 0 }
      }
      if (t.type === 'entree') {
        categoryTotals[t.category].entrees += t.amount
      } else {
        categoryTotals[t.category].sorties += t.amount
      }
    })

    return Object.keys(categoryTotals).map(category => ({
      name: category,
      entrees: categoryTotals[category].entrees,
      sorties: categoryTotals[category].sorties,
      total: categoryTotals[category].entrees + categoryTotals[category].sorties
    })).sort((a, b) => b.total - a.total)
  }

  const getMonthlyData = () => {
    const monthlyTotals = {}
    transactions.forEach(t => {
      const month = new Date(t.date_operation).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
      if (!monthlyTotals[month]) {
        monthlyTotals[month] = { entrees: 0, sorties: 0 }
      }
      if (t.type === 'entree') {
        monthlyTotals[month].entrees += t.amount
      } else {
        monthlyTotals[month].sorties += t.amount
      }
    })

    return Object.keys(monthlyTotals).map(month => ({
      month,
      entrees: monthlyTotals[month].entrees,
      sorties: monthlyTotals[month].sorties,
      solde: monthlyTotals[month].entrees - monthlyTotals[month].sorties
    }))
  }

  const getTypeData = () => {
    return [
      { name: 'Entrées', value: summary.totalEntrees, color: '#10B981' },
      { name: 'Sorties', value: summary.totalSorties, color: '#EF4444' }
    ]
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900 mb-1">{payload[0].name}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.dataKey}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Chargement des rapports...</p>
        </div>
      </div>
    )
  }

  const categoryData = getCategoryData()
  const monthlyData = getMonthlyData()
  const typeData = getTypeData()

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 pb-8">
      {/* Summary Cards with Animation */}
      <div className="p-4 space-y-3">
        <div 
          className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-5 text-white shadow-xl relative overflow-hidden"
          style={{ animation: 'fadeIn 0.4s ease-out' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium opacity-90">Solde Total</span>
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{formatCurrency(summary.solde)}</p>
            <p className="text-xs opacity-75">Mise à jour en temps réel</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div 
            className="bg-white rounded-2xl p-4 shadow-md border-2 border-green-100 hover:shadow-lg transition-all"
            style={{ animation: 'slideUp 0.4s ease-out 0.1s both' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-xs font-semibold text-gray-700">Entrées</span>
            </div>
            <p className="text-xl font-bold text-green-600">{formatCurrency(summary.totalEntrees)}</p>
          </div>

          <div 
            className="bg-white rounded-2xl p-4 shadow-md border-2 border-red-100 hover:shadow-lg transition-all"
            style={{ animation: 'slideUp 0.4s ease-out 0.2s both' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-gradient-to-br from-red-50 to-red-100 rounded-xl">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <span className="text-xs font-semibold text-gray-700">Sorties</span>
            </div>
            <p className="text-xl font-bold text-red-600">{formatCurrency(summary.totalSorties)}</p>
          </div>
        </div>
      </div>

      {/* Charts with improved spacing */}
      <div className="px-4 space-y-5">
        {/* Type Distribution */}
        <div 
          className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
          style={{ animation: 'fadeIn 0.5s ease-out 0.3s both' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
            <h3 className="text-base font-bold text-gray-900">Répartition Entrées/Sorties</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={typeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={70}
                fill="#8884d8"
                dataKey="value"
              >
                {typeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Chart */}
        <div 
          className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
          style={{ animation: 'fadeIn 0.5s ease-out 0.4s both' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-6 bg-gradient-to-b from-green-600 to-emerald-600 rounded-full"></div>
            <h3 className="text-base font-bold text-gray-900">Par Catégorie</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData.slice(0, 6)} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="entrees" fill="#10B981" radius={[0, 4, 4, 0]} />
              <Bar dataKey="sorties" fill="#EF4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Trend */}
        {monthlyData.length > 0 && (
          <div 
            className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
            style={{ animation: 'fadeIn 0.5s ease-out 0.5s both' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-6 bg-gradient-to-b from-purple-600 to-pink-600 rounded-full"></div>
              <h3 className="text-base font-bold text-gray-900">Évolution Mensuelle</h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData} margin={{ left: 0, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="entrees" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} name="Entrées" />
                <Line type="monotone" dataKey="sorties" stroke="#EF4444" strokeWidth={2} dot={{ r: 4 }} name="Sorties" />
                <Line type="monotone" dataKey="solde" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} name="Solde" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top Categories */}
        <div 
          className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
          style={{ animation: 'fadeIn 0.5s ease-out 0.6s both' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-6 bg-gradient-to-b from-orange-600 to-red-600 rounded-full"></div>
            <h3 className="text-base font-bold text-gray-900">Top Catégories</h3>
          </div>
          <div className="space-y-3">
            {categoryData.slice(0, 5).map((cat, index) => (
              <div 
                key={cat.name} 
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all active:scale-98"
                style={{ animation: `slideRight 0.4s ease-out ${0.7 + index * 0.1}s both` }}
              >
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                >
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{cat.name}</p>
                  <div className="flex gap-3 text-xs mt-1">
                    <span className="text-green-600 font-medium">↑ {formatCurrency(cat.entrees)}</span>
                    <span className="text-red-600 font-medium">↓ {formatCurrency(cat.sorties)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{formatCurrency(cat.total)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideRight {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  )
}
