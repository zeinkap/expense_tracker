import { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Plus, Edit2, Trash2, Play, Pause, Calendar, DollarSign, Repeat } from 'lucide-react';
import { format } from 'date-fns';
import RecurringExpenseForm from './RecurringExpenseForm';
import ConfirmDialog from './ConfirmDialog';

export default function RecurringExpenses() {
    const { recurringExpenses, deleteRecurringExpense, toggleRecurringExpense } = useExpenses();
    const [showForm, setShowForm] = useState(false);
    const [editingRecurring, setEditingRecurring] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState({ show: false, expenseId: null, expenseTitle: '' });

    const getFrequencyLabel = (frequency) => {
        const labels = {
            'weekly': 'Weekly',
            'biweekly': 'Bi-weekly',
            'monthly': 'Monthly',
            'yearly': 'Yearly'
        };
        return labels[frequency] || frequency;
    };

    const handleEdit = (recurring) => {
        setEditingRecurring(recurring);
        setShowForm(true);
    };

    const handleFormSuccess = () => {
        setShowForm(false);
        setEditingRecurring(null);
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingRecurring(null);
    };

    const handleDeleteClick = (recurring) => {
        setDeleteConfirm({ show: true, expenseId: recurring.id, expenseTitle: recurring.category });
    };

    const handleDeleteConfirm = () => {
        deleteRecurringExpense(deleteConfirm.expenseId);
        setDeleteConfirm({ show: false, expenseId: null, expenseTitle: '' });
    };

    const handleDeleteCancel = () => {
        setDeleteConfirm({ show: false, expenseId: null, expenseTitle: '' });
    };

    if (showForm) {
        return (
            <div className="animate-fade-in">
                <button
                    onClick={handleCancel}
                    className="text-sm text-muted"
                    style={{ background: 'none', border: 'none', marginBottom: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                    ← Back to Recurring Expenses
                </button>
                <RecurringExpenseForm
                    editData={editingRecurring}
                    onSuccess={handleFormSuccess}
                    onCancel={handleCancel}
                />
            </div>
        );
    }

    return (
        <div className="recurring-expenses">
            <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0 }}>Recurring Expenses</h2>
                <button
                    onClick={() => setShowForm(true)}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Plus size={20} />
                    Add Recurring
                </button>
            </div>

            {recurringExpenses.length === 0 ? (
                <div className="card animate-fade-in" style={{ textAlign: 'center', padding: '3rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔄</div>
                    <h3 className="text-muted">No recurring expenses yet</h3>
                    <p className="text-muted">Add recurring expenses like rent, utilities, or subscriptions</p>
                    <button
                        onClick={() => setShowForm(true)}
                        className="btn btn-primary"
                        style={{ marginTop: '1rem' }}
                    >
                        <Plus size={20} style={{ marginRight: '8px' }} />
                        Add Your First Recurring Expense
                    </button>
                </div>
            ) : (
                <div className="expense-items">
                    {recurringExpenses.map((recurring, index) => (
                        <div
                            key={recurring.id}
                            className="card animate-fade-in"
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '1.25rem',
                                marginBottom: '0.75rem',
                                opacity: recurring.isActive ? 1 : 0.6,
                                animationDelay: `${Math.min(index * 0.05, 0.5)}s`
                            }}
                        >
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    <Repeat size={16} style={{ color: recurring.isActive ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                                    <span style={{ fontWeight: '600', fontSize: '1rem' }}>
                                        {recurring.category}
                                        {recurring.subcategory && (
                                            <span style={{ fontWeight: '400', opacity: 0.7 }}> • {recurring.subcategory}</span>
                                        )}
                                    </span>
                                    {!recurring.isActive && (
                                        <span style={{
                                            fontSize: '0.7rem',
                                            padding: '2px 8px',
                                            borderRadius: '12px',
                                            backgroundColor: 'rgba(166, 173, 200, 0.2)',
                                            color: 'var(--text-muted)'
                                        }}>
                                            Paused
                                        </span>
                                    )}
                                </div>
                                <div className="text-sm text-muted" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Calendar size={14} />
                                        {getFrequencyLabel(recurring.frequency)}
                                    </span>
                                    <span>•</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        Next: {format(new Date(recurring.nextDueDate), 'MMM d, yyyy')}
                                    </span>
                                    {recurring.note && (
                                        <>
                                            <span>•</span>
                                            <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {recurring.note}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                                    ${recurring.amount.toFixed(2)}
                                </span>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    <button
                                        onClick={() => toggleRecurringExpense(recurring.id)}
                                        className="btn-icon"
                                        style={{ padding: '6px', color: recurring.isActive ? '#fab387' : '#a6e3a1' }}
                                        title={recurring.isActive ? 'Pause' : 'Resume'}
                                    >
                                        {recurring.isActive ? <Pause size={16} /> : <Play size={16} />}
                                    </button>
                                    <button
                                        onClick={() => handleEdit(recurring)}
                                        className="btn-icon"
                                        style={{ padding: '6px' }}
                                        title="Edit"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteClick(recurring)}
                                        className="btn-icon"
                                        style={{ padding: '6px', color: '#f38ba8' }}
                                        title="Delete"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmDialog
                isOpen={deleteConfirm.show}
                title="Delete Recurring Expense"
                message={`Are you sure you want to delete the recurring expense "${deleteConfirm.expenseTitle}"? This action cannot be undone.`}
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
                confirmText="Delete"
                cancelText="Cancel"
                danger={true}
            />
        </div>
    );
}
