import { useState, useEffect } from 'react';
import { Filter, X } from 'lucide-react';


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

const CATEGORIES = ['All', ...Object.keys(CATEGORY_SUBCATEGORIES)];
const EMOTIONS = ['All', 'Needed', 'Impulse', 'Regret', 'Happy'];

export default function ExpenseFilters({ onFilterChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        category: 'All',
        subcategory: 'All',
        emotion: 'All',
        startDate: '',
        endDate: '',
        minAmount: '',
        maxAmount: ''
    });

    useEffect(() => {
        onFilterChange(filters);
    }, [filters, onFilterChange]);

    const handleChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            category: 'All',
            subcategory: 'All',
            emotion: 'All',
            startDate: '',
            endDate: '',
            minAmount: '',
            maxAmount: ''
        });
    };

    return (
        <div className="card" style={{ marginBottom: '1rem' }}>
            <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                    <Filter size={18} />
                    Filters & Search
                </div>
                <span className="text-sm text-muted">{isOpen ? 'Hide' : 'Show'}</span>
            </div>

            {isOpen && (
                <div style={{ marginTop: '1rem', display: 'grid', gap: '1rem' }}>
                    {/* Search */}
                    <div>
                        <label className="input-label">Search</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Search notes..."
                            value={filters.search}
                            onChange={(e) => handleChange('search', e.target.value)}
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label className="input-label">Category</label>
                        <select
                            className="form-input"
                            value={filters.category}
                            onChange={(e) => {
                                handleChange('category', e.target.value);
                                handleChange('subcategory', 'All');
                            }}
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Subcategory */}
                    {filters.category !== 'All' && CATEGORY_SUBCATEGORIES[filters.category] && (
                        <div>
                            <label className="input-label">Subcategory</label>
                            <select
                                className="form-input"
                                value={filters.subcategory}
                                onChange={(e) => handleChange('subcategory', e.target.value)}
                            >
                                <option value="All">All</option>
                                {CATEGORY_SUBCATEGORIES[filters.category].map(subcat => (
                                    <option key={subcat} value={subcat}>{subcat}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Emotion */}
                    <div>
                        <label className="input-label">Emotion</label>
                        <select
                            className="form-input"
                            value={filters.emotion}
                            onChange={(e) => handleChange('emotion', e.target.value)}
                        >
                            {EMOTIONS.map(emo => (
                                <option key={emo} value={emo}>{emo}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date Range */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <div>
                            <label className="input-label">Start Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={filters.startDate}
                                onChange={(e) => handleChange('startDate', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="input-label">End Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={filters.endDate}
                                onChange={(e) => handleChange('endDate', e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Amount Range */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <div>
                            <label className="input-label">Min Amount</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="0"
                                value={filters.minAmount}
                                onChange={(e) => handleChange('minAmount', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="input-label">Max Amount</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="Any"
                                value={filters.maxAmount}
                                onChange={(e) => handleChange('maxAmount', e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        onClick={clearFilters}
                        className="btn"
                        style={{ width: '100%', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-secondary)' }}
                    >
                        <X size={16} style={{ marginRight: '8px' }} />
                        Clear Filters
                    </button>
                </div>
            )}
        </div>
    );
}
