import { useState, useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { PlusCircle, Save, X } from 'lucide-react';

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
const FREQUENCIES = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'biweekly', label: 'Bi-weekly (Every 2 weeks)' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
];

// Helper to get local date string in YYYY-MM-DD format
const getLocalDateString = (date = new Date()) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export default function RecurringExpenseForm({ onSuccess, editData = null, onCancel }) {
    const { addRecurringExpense, editRecurringExpense } = useExpenses();
    const [formData, setFormData] = useState({
        amount: '',
        category: 'Housing',
        subcategory: '',
        note: '',
        paymentMethod: 'Online Transfer',
        frequency: 'monthly',
        nextDueDate: getLocalDateString()
    });

    useEffect(() => {
        if (editData) {
            setFormData({
                ...editData,
                nextDueDate: getLocalDateString(new Date(editData.nextDueDate))
            });
        }
    }, [editData]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.amount || isNaN(formData.amount)) {
            alert('Please enter a valid amount');
            return;
        }

        const recurringData = {
            ...formData,
            amount: parseFloat(formData.amount),
            nextDueDate: new Date(`${formData.nextDueDate}T00:00:00`).toISOString()
        };

        if (editData) {
            editRecurringExpense(editData.id, recurringData);
        } else {
            addRecurringExpense(recurringData);
        }

        setFormData({
            amount: '',
            category: 'Housing',
            subcategory: '',
            note: '',
            paymentMethod: 'Online Transfer',
            frequency: 'monthly',
            nextDueDate: new Date().toISOString().split('T')[0]
        });

        if (onSuccess) onSuccess();
    };

    return (
        <div className="card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className="text-lg font-bold">
                    {editData ? 'Edit Recurring Expense' : 'Add Recurring Expense'}
                </h2>
                {onCancel && (
                    <button onClick={onCancel} className="btn-icon">
                        <X size={20} />
                    </button>
                )}
            </div>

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
                    <label className="input-label">Next Due Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={formData.nextDueDate}
                        onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
                        required
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Frequency</label>
                    <select
                        className="form-input"
                        value={formData.frequency}
                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    >
                        {FREQUENCIES.map(freq => (
                            <option key={freq.value} value={freq.value}>{freq.label}</option>
                        ))}
                    </select>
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
                    <label className="input-label">Description (Optional)</label>
                    <input
                        type="text"
                        className="form-input"
                        value={formData.note}
                        onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                        placeholder="e.g., Monthly rent, Netflix subscription"
                    />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                    {editData ? <Save size={20} style={{ marginRight: '8px' }} /> : <PlusCircle size={20} style={{ marginRight: '8px' }} />}
                    {editData ? 'Save Changes' : 'Add Recurring Expense'}
                </button>
            </form>
        </div>
    );
}
