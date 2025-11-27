import { useState, useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { format, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
import { Trash2, Edit2, Download, FileText, Search, Filter } from 'lucide-react';
import AddExpenseForm from './AddExpenseForm';
import ExpenseFilters from './ExpenseFilters';
import { exportToCSV, exportToPDF } from '../utils/exportUtils';

export default function ExpenseList() {
  const { getRecentExpenses, deleteExpense } = useExpenses();
  const [editingExpense, setEditingExpense] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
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

  // Get all expenses (not just recent) for filtering
  const allExpenses = getRecentExpenses(1000);

  const filteredExpenses = useMemo(() => {
    return allExpenses.filter(exp => {
      // Search
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const noteMatch = (exp.note || '').toLowerCase().includes(searchLower);
        const catMatch = exp.category.toLowerCase().includes(searchLower);
        if (!noteMatch && !catMatch) return false;
      }

      // Category
      if (filters.category !== 'All' && exp.category !== filters.category) {
        return false;
      }

      // Subcategory
      if (filters.subcategory !== 'All' && exp.subcategory !== filters.subcategory) {
        return false;
      }

      // Emotion
      if (filters.emotion !== 'All' && exp.emotion !== filters.emotion) {
        return false;
      }

      // Date Range
      if (filters.startDate || filters.endDate) {
        const expDate = new Date(exp.date);
        const start = filters.startDate ? startOfDay(parseISO(filters.startDate)) : new Date(0);
        const end = filters.endDate ? endOfDay(parseISO(filters.endDate)) : new Date(8640000000000000);

        if (!isWithinInterval(expDate, { start, end })) return false;
      }

      // Amount Range
      if (filters.minAmount && exp.amount < parseFloat(filters.minAmount)) return false;
      if (filters.maxAmount && exp.amount > parseFloat(filters.maxAmount)) return false;

      return true;
    });
  }, [allExpenses, filters]);

  if (editingExpense) {
    return (
      <div className="animate-fade-in">
        <button
          onClick={() => setEditingExpense(null)}
          className="text-sm text-muted"
          style={{ background: 'none', border: 'none', marginBottom: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          ← Back to List
        </button>
        <AddExpenseForm
          editData={editingExpense}
          onSuccess={() => setEditingExpense(null)}
        />
      </div>
    );
  }

  return (
    <div className="expense-list">
      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Activity</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn btn-icon ${showFilters ? 'active' : ''}`}
            style={{ background: showFilters ? 'var(--bg-tertiary)' : 'transparent' }}
            title="Toggle Filters"
          >
            <Filter size={20} />
          </button>
          <button
            onClick={() => exportToCSV(filteredExpenses)}
            className="btn btn-icon"
            title="Export CSV"
          >
            <Download size={20} />
          </button>
          <button
            onClick={() => exportToPDF(filteredExpenses)}
            className="btn btn-icon"
            title="Export PDF"
          >
            <FileText size={20} />
          </button>
        </div>
      </div>

      <div className={`filter-section ${showFilters ? 'open' : ''}`} style={{
        display: showFilters ? 'block' : 'none',
        marginBottom: '1.5rem',
        animation: 'fadeIn 0.3s ease-out'
      }}>
        <ExpenseFilters onFilterChange={setFilters} />
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="card animate-fade-in" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <p className="text-muted">No expenses found matching filters.</p>
        </div>
      ) : (
        <div className="expense-items">
          {filteredExpenses.map((expense, index) => {
            // Emotion badge colors
            const emotionColors = {
              'Needed': '#89b4fa',
              'Impulse': '#fab387',
              'Regret': '#f38ba8',
              'Happy': '#a6e3a1'
            };

            return (
              <div
                key={expense.id}
                className="card animate-fade-in"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1.25rem',
                  marginBottom: '0.75rem',
                  animationDelay: `${Math.min(index * 0.05, 0.5)}s`
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1rem' }}>
                      {expense.category}
                      {expense.subcategory && (
                        <span style={{ fontWeight: '400', opacity: 0.7 }}> • {expense.subcategory}</span>
                      )}
                    </span>
                    {expense.emotion && (
                      <span style={{
                        fontSize: '0.7rem',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        backgroundColor: `${emotionColors[expense.emotion]}20`,
                        color: emotionColors[expense.emotion],
                        fontWeight: '600',
                        border: `1px solid ${emotionColors[expense.emotion]}40`
                      }}>
                        {expense.emotion}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {format(new Date(expense.date), 'MMM d, h:mm a')}
                    {expense.note && (
                      <>
                        <span style={{ opacity: 0.5 }}>•</span>
                        <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {expense.note}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                    ${expense.amount.toFixed(2)}
                  </span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      onClick={() => setEditingExpense(expense)}
                      className="btn-icon"
                      style={{ padding: '6px' }}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => deleteExpense(expense.id)}
                      className="btn-icon"
                      style={{ padding: '6px', color: '#f38ba8' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
