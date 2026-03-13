import { TrendingUp, TrendingDown, Wallet, Calendar, CalendarDays } from 'lucide-react'

export default function SummaryCards({ summary }) {
  const cards = [
    {
      title: 'Total Entrées',
      value: summary.totalEntrees,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Total Sorties',
      value: summary.totalSorties,
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    },
    {
      title: 'Solde',
      value: summary.solde,
      icon: Wallet,
      color: summary.solde >= 0 ? 'text-blue-600' : 'text-red-600',
      bgColor: summary.solde >= 0 ? 'bg-blue-50' : 'bg-red-50',
      borderColor: summary.solde >= 0 ? 'border-blue-200' : 'border-red-200'
    },
    {
      title: 'Total Aujourd\'hui',
      value: summary.totalToday,
      icon: Calendar,
      color: summary.totalToday >= 0 ? 'text-purple-600' : 'text-orange-600',
      bgColor: summary.totalToday >= 0 ? 'bg-purple-50' : 'bg-orange-50',
      borderColor: summary.totalToday >= 0 ? 'border-purple-200' : 'border-orange-200'
    },
    {
      title: 'Total ce Mois',
      value: summary.totalMonth,
      icon: CalendarDays,
      color: summary.totalMonth >= 0 ? 'text-indigo-600' : 'text-pink-600',
      bgColor: summary.totalMonth >= 0 ? 'bg-indigo-50' : 'bg-pink-50',
      borderColor: summary.totalMonth >= 0 ? 'border-indigo-200' : 'border-pink-200'
    }
  ]

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA'
    }).format(amount)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`${card.bgColor} ${card.borderColor} border-2 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">{card.title}</h3>
            <card.icon className={`w-5 h-5 ${card.color}`} />
          </div>
          <p className={`text-2xl font-bold ${card.color}`}>
            {formatCurrency(card.value)}
          </p>
        </div>
      ))}
    </div>
  )
}
