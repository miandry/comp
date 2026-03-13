import { useState, useEffect } from 'react'
import { Plus, Edit, X } from 'lucide-react'
import axios from 'axios'

export default function MobileTransactionForm({ onSubmit, editingTransaction, onCancelEdit, onClose }) {
  const [formData, setFormData] = useState({
    type: 'entree',
    amount: '',
    description: '',
    category: '',
    date_operation: new Date().toISOString().split('T')[0]
  })
  const [categories, setCategories] = useState([])
  const [showNewCategory, setShowNewCategory] = useState(false)
  const [newCategory, setNewCategory] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        type: editingTransaction.type,
        amount: editingTransaction.amount,
        description: editingTransaction.description,
        category: editingTransaction.category,
        date_operation: editingTransaction.date_operation
      })
    }
  }, [editingTransaction])

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/transactions/categories')
      setCategories(response.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'category' && value === '__new__') {
      setShowNewCategory(true)
      setFormData(prev => ({ ...prev, category: '' }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
      if (name === 'category') {
        setShowNewCategory(false)
      }
    }
  }

  const handleAddNewCategory = () => {
    if (newCategory.trim()) {
      setFormData(prev => ({ ...prev, category: newCategory.trim() }))
      if (!categories.includes(newCategory.trim())) {
        setCategories(prev => [...prev, newCategory.trim()].sort())
      }
      setNewCategory('')
      setShowNewCategory(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.amount || !formData.description || !formData.category) {
      alert('Veuillez remplir tous les champs')
      return
    }

    const transaction = {
      ...formData,
      amount: parseFloat(formData.amount)
    }

    if (editingTransaction) {
      onSubmit(editingTransaction.id, transaction)
    } else {
      onSubmit(transaction)
    }

    fetchCategories()
    setFormData({
      type: 'entree',
      amount: '',
      description: '',
      category: '',
      date_operation: new Date().toISOString().split('T')[0]
    })
    setShowNewCategory(false)
    setNewCategory('')
    onClose()
  }

  const handleCancel = () => {
    onCancelEdit()
    setFormData({
      type: 'entree',
      amount: '',
      description: '',
      category: '',
      date_operation: new Date().toISOString().split('T')[0]
    })
    onClose()
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end"
      style={{ animation: 'fadeIn 0.2s ease-out' }}
      onClick={onClose}
    >
      <div 
        className="bg-white w-full rounded-t-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
        style={{ animation: 'slideUp 0.3s ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
        </div>
        
        <div className="sticky top-0 bg-gradient-to-b from-white to-white/95 backdrop-blur-sm border-b border-gray-200 px-5 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${
              editingTransaction ? 'bg-blue-100' : 'bg-green-100'
            }`}>
              {editingTransaction ? (
                <Edit className="w-5 h-5 text-blue-600" />
              ) : (
                <Plus className="w-5 h-5 text-green-600" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {editingTransaction ? 'Modifier' : 'Nouvelle transaction'}
              </h2>
              <p className="text-xs text-gray-500">
                {editingTransaction ? 'Mettre à jour les détails' : 'Ajouter une nouvelle entrée'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-all active:scale-90"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>
        
        <style jsx>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
          }
        `}</style>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'entree' }))}
                className={`py-3 px-4 rounded-lg font-medium transition-colors ${
                  formData.type === 'entree'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                Entrée
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'sortie' }))}
                className={`py-3 px-4 rounded-lg font-medium transition-colors ${
                  formData.type === 'sortie'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                Sortie
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Montant (Ar)
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              step="0.01"
              min="0"
              required
              className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Salaire, Loyer..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie
            </label>
            {!showNewCategory ? (
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Sélectionner</option>
                {categories.map((cat, index) => (
                  <option key={index} value={cat}>{cat}</option>
                ))}
                <option value="__new__">➕ Nouvelle catégorie</option>
              </select>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Nouvelle catégorie..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={handleAddNewCategory}
                  className="px-4 py-3 bg-green-600 text-white rounded-lg"
                >
                  ✓
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewCategory(false)
                    setNewCategory('')
                  }}
                  className="px-4 py-3 bg-gray-300 text-gray-700 rounded-lg"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              name="date_operation"
              value={formData.date_operation}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className={`flex-1 py-4 px-6 rounded-xl font-bold text-white shadow-lg transition-all active:scale-95 ${
                editingTransaction
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:shadow-blue-200'
                  : 'bg-gradient-to-r from-green-600 to-green-700 hover:shadow-green-200'
              }`}
            >
              {editingTransaction ? '✓ Mettre à jour' : '+ Ajouter'}
            </button>
            {editingTransaction && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-4 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all active:scale-95"
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
