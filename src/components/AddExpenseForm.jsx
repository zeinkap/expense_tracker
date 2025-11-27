import { useState, useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { PlusCircle, Save } from 'lucide-react';
import { format } from 'date-fns';

const CATEGORY_SUBCATEGORIES = {
  'Food': ['Groceries', 'Eating out', 'Coffee/Snacks'],
  'Transport': ['Gas/Fuel', 'Public Transit', 'Taxi/Rideshare', 'Parking'],
  'Housing': ['Rent/Mortgage', 'Utilities', 'Maintenance', 'Furniture'],
  'Entertainment': ['Movies/Shows', 'Games', 'Events', 'Hobbies'],
  'Shopping': ['Clothing', 'Electronics', 'Personal Care', 'Gifts'],
  'Health': ['Medical', 'Pharmacy', 'Fitness', 'Insurance'],
  'Bills': ['Internet', 'Phone', 'Subscriptions', 'Other Bills'],
  'Other': ['Miscellaneous']
};

const CATEGORIES = Object.keys(CATEGORY_SUBCATEGORIES);
const PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'Online Transfer'];
const EMOTIONS = ['Needed', 'Impulse', 'Regret', 'Happy'];

// Helper to get local date string in YYYY-MM-DD format
const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function AddExpenseForm({ onSuccess, editData = null, initialDate = null }) {
  const { addExpense, editExpense } = useExpenses();
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    subcategory: '',
    note: '',
    paymentMethod: 'Cash',
    emotion: '',
    date: getLocalDateString()
  });

  useEffect(() => {
    if (editData) {
      setFormData({
        ...editData,
        date: format(new Date(editData.date), 'yyyy-MM-dd')
      });
    } else if (initialDate) {
      setFormData(prev => ({
        ...prev,
        date: format(initialDate, 'yyyy-MM-dd')
      }));
    }
  }, [editData, initialDate]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.amount || isNaN(formData.amount)) {
      alert('Please enter a valid amount');
      return;
    }

    // Create date object
    let localDate;
    const today = getLocalDateString();

    if (formData.date === today) {
      // If adding for today, use current time
      localDate = new Date();
    } else {
      // If adding for another day, default to midnight (or preserve existing behavior)
      localDate = new Date(`${formData.date}T00:00:00`);
    }

    const expenseData = {
      ...formData,
      amount: parseFloat(formData.amount),
      date: localDate.toISOString()
    };

    if (editData) {
      editExpense(editData.id, expenseData);
    } else {
      addExpense(expenseData);
    }

    setFormData({
      amount: '',
      category: 'Food',
      subcategory: '',
      note: '',
      paymentMethod: 'Cash',
      emotion: '',
      date: getLocalDateString()
    });

    if (onSuccess) onSuccess();
  };

  return (
    <div className="card animate-fade-in">
      <h2 className="text-lg font-bold mb-4">
        {editData ? 'Edit Expense' : (initialDate ? `Add Expense for ${format(initialDate, 'MMM d')}` : 'Add New Expense')}
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label className="input-label">Amount ($)</label>
          <input
            type="number"
            step="0.01"
            className="form-input"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            required
          />
        </div>

        <div className="input-group">
          <label className="input-label">Date</label>
          <input
            type="date"
            className="form-input"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>

        <div className="input-group">
          <label className="input-label">Category</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '8px' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setFormData({ ...formData, category: cat, subcategory: '' })}
                className={`btn ${formData.category === cat ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.8rem', padding: '6px' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Subcategory Selection */}
        {formData.category && CATEGORY_SUBCATEGORIES[formData.category] && (
          <div className="input-group">
            <label className="input-label">Subcategory</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {CATEGORY_SUBCATEGORIES[formData.category].map(subcat => (
                <button
                  key={subcat}
                  type="button"
                  onClick={() => setFormData({ ...formData, subcategory: formData.subcategory === subcat ? '' : subcat })}
                  className={`btn ${formData.subcategory === subcat ? 'btn-primary' : 'btn-secondary'}`}
                  style={{
                    fontSize: '0.8rem',
                    padding: '6px 12px',
                    border: formData.subcategory === subcat ? 'none' : '1px solid var(--border-color)'
                  }}
                >
                  {subcat}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="input-group">
          <label className="input-label">How did you feel?</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {EMOTIONS.map(emotion => (
              <button
                key={emotion}
                type="button"
                onClick={() => setFormData({ ...formData, emotion: formData.emotion === emotion ? '' : emotion })}
                className={`btn ${formData.emotion === emotion ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  fontSize: '0.8rem',
                  padding: '6px 12px',
                  border: formData.emotion === emotion ? 'none' : '1px solid var(--border-color)'
                }}
              >
                {emotion}
              </button>
            ))}
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Payment Method</label>
          <select
            className="form-input"
            value={formData.paymentMethod}
            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
          >
            {PAYMENT_METHODS.map(method => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
        </div>

        <div className="input-group">
          <label className="input-label">Note (Optional)</label>
          <input
            type="text"
            className="form-input"
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            placeholder="What was this for?"
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
          {editData ? <Save size={20} style={{ marginRight: '8px' }} /> : <PlusCircle size={20} style={{ marginRight: '8px' }} />}
          {editData ? 'Save Changes' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}
