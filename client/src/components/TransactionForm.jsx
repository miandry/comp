import { useState, useEffect } from 'react'
import { Plus, Edit, X } from 'lucide-react'
import axios from 'axios'

export default function TransactionForm({ onSubmit, editingTransaction, onCancelEdit }) {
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
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 sticky top-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {editingTransaction ? (
            <Edit className="w-5 h-5 text-blue-600" />
          ) : (
            <Plus className="w-5 h-5 text-blue-600" />
          )}
          <h2 className="text-lg font-semibold text-gray-800">
            {editingTransaction ? 'Modifier la transaction' : 'Nouvelle transaction'}
          </h2>
        </div>
        {editingTransaction && (
          <button
            onClick={handleCancel}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'entree' }))}
              className={`py-2 px-4 rounded-lg font-medium transition-colors ${
                formData.type === 'entree'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Entrée
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: 'sortie' }))}
              className={`py-2 px-4 rounded-lg font-medium transition-colors ${
                formData.type === 'sortie'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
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
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Ex: Salaire, Loyer, Courses..."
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map((cat, index) => (
                <option key={index} value={cat}>{cat}</option>
              ))}
              <option value="__new__">➕ Ajouter une nouvelle catégorie</option>
            </select>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Nouvelle catégorie..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddNewCategory()
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddNewCategory}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                ✓
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewCategory(false)
                  setNewCategory('')
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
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
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          type="submit"
          className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors ${
            editingTransaction
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {editingTransaction ? 'Mettre à jour' : 'Ajouter la transaction'}
        </button>
      </form>
    </div>
  )
}
