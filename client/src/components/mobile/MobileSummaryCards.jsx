import { TrendingUp, TrendingDown, Wallet, Calendar, DollarSign } from 'lucide-react'

export default function MobileSummaryCards({ summary }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const cards = [
    {
      title: 'Solde',
      value: summary.solde,
      icon: Wallet,
      color: summary.solde >= 0 ? 'blue' : 'orange',
      bgColor: summary.solde >= 0 ? 'from-blue-50 to-blue-100' : 'from-orange-50 to-orange-100',
      borderColor: summary.solde >= 0 ? 'border-blue-200' : 'border-orange-200',
      textColor: summary.solde >= 0 ? 'text-blue-600' : 'text-orange-600'
    },
    {
      title: 'Entrées',
      value: summary.totalEntrees,
      icon: TrendingUp,
      color: 'green',
      bgColor: 'from-green-50 to-green-100',
      borderColor: 'border-green-200',
      textColor: 'text-green-600'
    },
    {
      title: 'Sorties',
      value: summary.totalSorties,
      icon: TrendingDown,
      color: 'red',
      bgColor: 'from-red-50 to-red-100',
      borderColor: 'border-red-200',
      textColor: 'text-red-600'
    },
    {
      title: "Aujourd'hui",
      value: summary.totalToday,
      icon: Calendar,
      color: 'purple',
      bgColor: 'from-purple-50 to-purple-100',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-600'
    },
    {
      title: 'Ce mois',
      value: summary.totalMonth,
      icon: DollarSign,
      color: 'indigo',
      bgColor: 'from-indigo-50 to-indigo-100',
      borderColor: 'border-indigo-200',
      textColor: 'text-indigo-600'
    }
  ]

  return (
    <div className="p-4 space-y-3">
      {/* Main Balance Card */}
      <div 
        className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-5 text-white shadow-xl relative overflow-hidden"
        style={{
          animation: 'slideDown 0.4s ease-out'
        }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium opacity-90">Solde Total</span>
            </div>
          </div>
          <p className="text-3xl font-bold mb-1">{formatCurrency(summary.solde)}</p>
          <div className="flex items-center gap-2 text-xs opacity-75">
            <Calendar className="w-3 h-3" />
            <span>{new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {cards.slice(1).map((card, index) => {
          const Icon = card.icon
          return (
            <div
              key={index}
              className={`bg-gradient-to-br ${card.bgColor} border ${card.borderColor} rounded-xl p-4 shadow-sm hover:shadow-md transition-all active:scale-95`}
              style={{
                animation: `slideUp 0.4s ease-out ${(index + 1) * 0.1}s both`
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 ${card.textColor} bg-white/80 rounded-lg`}>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xs font-medium text-gray-700">{card.title}</p>
              </div>
              <p className={`text-lg font-bold ${card.textColor}`}>
                {formatCurrency(card.value)}
              </p>
            </div>
          )
        })}
      </div>

      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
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
      `}</style>
    </div>
  )
}
