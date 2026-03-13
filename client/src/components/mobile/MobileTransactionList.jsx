import { Edit2, Trash2, TrendingUp, TrendingDown, Loader, Calendar, Tag, Plus, User } from 'lucide-react'

export default function MobileTransactionList({ 
  transactions, 
  onEdit, 
  onDelete, 
  loading, 
  hasMore,
  onLoadMore,
  initialLoading 
}) {

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Hier'
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      })
    }
  }


  if (initialLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <Loader className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center p-12">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="w-10 h-10 text-gray-400" />
        </div>
        <p className="text-gray-900 font-semibold mb-1">Aucune transaction</p>
        <p className="text-gray-500 text-sm">Commencez par ajouter une transaction</p>
      </div>
    )
  }

  return (
    <div className="px-4 pb-4">
      <div className="space-y-3">
        {transactions.map((transaction, index) => (
          <div
            key={transaction.id}
            className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md ${
              transaction.type === 'entree' 
                ? 'border-l-4 border-l-green-500' 
                : 'border-l-4 border-l-red-500'
            }`}
            style={{
              animation: `slideIn 0.3s ease-out ${index * 0.05}s both`
            }}
          >
            <div className="p-3">
              <div className="flex items-start gap-2 mb-2">
                <div className={`p-2 rounded-xl flex-shrink-0 ${
                  transaction.type === 'entree' 
                    ? 'bg-green-50' 
                    : 'bg-red-50'
                }`}>
                  {transaction.type === 'entree' ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-base leading-tight mb-1">
                    {transaction.description}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      <span className="px-2 py-0.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-full font-medium">
                        {transaction.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(transaction.date_operation)}</span>
                    </div>
                    {(transaction.author_name || transaction.author_username) && (
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span className="text-gray-600">{transaction.author_name || transaction.author_username}</span>
                      </div>
                    )}
                  </div>
                  <p className={`text-lg font-bold mt-1 ${
                    transaction.type === 'entree' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'entree' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
                
                <div className="flex flex-col gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => onEdit(transaction)}
                    className="flex items-center justify-center w-8 h-8 text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 active:bg-blue-200 transition-colors"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(transaction.id)}
                    className="flex items-center justify-center w-8 h-8 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 active:bg-red-200 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="flex items-center justify-center py-6">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Chargement...</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                <span>Charger plus</span>
              </>
            )}
          </button>
        </div>
      )}

      {!hasMore && transactions.length > 0 && (
        <div className="text-center py-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            <p className="text-gray-600 text-sm font-medium">Toutes les transactions affichées</p>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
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
