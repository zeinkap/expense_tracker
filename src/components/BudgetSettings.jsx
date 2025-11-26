import { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { X, Save } from 'lucide-react';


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

export default function BudgetSettings({ onClose }) {
    const { budgets, updateBudget, dailyBudget, updateDailyBudget } = useExpenses();
    const [localBudgets, setLocalBudgets] = useState(budgets);
    const [localDailyBudget, setLocalDailyBudget] = useState(dailyBudget);

    const handleChange = (category, value) => {
        setLocalBudgets(prev => ({
            ...prev,
            [category]: value
        }));
    };

    const handleSave = () => {
        Object.entries(localBudgets).forEach(([category, amount]) => {
            if (amount) {
                updateBudget(category, amount);
            }
        });
        updateDailyBudget(localDailyBudget);
        onClose();
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
        }}>
            <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px', maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 className="text-lg font-bold">Budget Settings</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <div className="input-group" style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <label className="input-label" style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>Daily Budget Goal</label>
                    <input
                        type="number"
                        className="form-input"
                        placeholder="e.g. 50.00"
                        value={localDailyBudget || ''}
                        onChange={(e) => setLocalDailyBudget(e.target.value)}
                    />
                    <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                        Stay under this amount to build your streak!
                    </div>
                </div>

                <h3 className="text-md font-bold mb-3">Monthly Category Limits</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {CATEGORIES.map(category => (
                        <div key={category} className="input-group" style={{ marginBottom: 0 }}>
                            <label className="input-label">{category}</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="No limit"
                                value={localBudgets[category] || ''}
                                onChange={(e) => handleChange(category, e.target.value)}
                            />
                        </div>
                    ))}
                </div>

                <button
                    onClick={handleSave}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '1.5rem' }}
                >
                    <Save size={18} style={{ marginRight: '8px' }} />
                    Save Settings
                </button>
            </div>
        </div>
    );
}
