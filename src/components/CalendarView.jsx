import { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    isToday
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Edit2, Trash2 } from 'lucide-react';
import AddExpenseForm from './AddExpenseForm';

export default function CalendarView() {
    const { expenses, deleteExpense } = useExpenses();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isAddingExpense, setIsAddingExpense] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const expensesForSelectedDate = expenses.filter(exp =>
        isSameDay(new Date(exp.date), selectedDate)
    );

    // Helper to check if a day has expenses
    const hasExpenses = (day) => {
        return expenses.some(exp => isSameDay(new Date(exp.date), day));
    };

    if (isAddingExpense || editingExpense) {
        return (
            <div className="animate-fade-in">
                <button
                    onClick={() => {
                        setIsAddingExpense(false);
                        setEditingExpense(null);
                    }}
                    className="text-sm text-muted"
                    style={{ background: 'none', border: 'none', marginBottom: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                    ← Back to Calendar
                </button>
                <AddExpenseForm
                    onSuccess={() => {
                        setIsAddingExpense(false);
                        setEditingExpense(null);
                    }}
                    initialDate={selectedDate}
                    editData={editingExpense}
                />
            </div>
        );
    }

    return (
        <div className="calendar-view animate-fade-in">
            {/* Calendar Header */}
            <div className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <button onClick={prevMonth} className="btn-icon"><ChevronLeft size={24} /></button>
                    <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{format(currentMonth, 'MMMM yyyy')}</h2>
                    <button onClick={nextMonth} className="btn-icon"><ChevronRight size={24} /></button>
                </div>

                {/* Days Header */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: '0.5rem' }}>
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                        <div key={day} className="text-xs text-muted" style={{ fontWeight: 'bold' }}>{day}</div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                    {calendarDays.map((day, idx) => {
                        const isSelected = isSameDay(day, selectedDate);
                        const isCurrentMonth = isSameMonth(day, monthStart);
                        const isDayToday = isToday(day);
                        const hasExp = hasExpenses(day);

                        return (
                            <div
                                key={day.toString()}
                                onClick={() => setSelectedDate(day)}
                                style={{
                                    aspectRatio: '1',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    cursor: 'pointer',
                                    background: isSelected ? 'var(--accent-primary)' : 'transparent',
                                    color: isSelected ? 'var(--bg-primary)' : (isCurrentMonth ? 'var(--text-primary)' : 'var(--text-muted)'),
                                    opacity: isCurrentMonth ? 1 : 0.3,
                                    border: isDayToday && !isSelected ? '1px solid var(--accent-primary)' : '1px solid transparent',
                                    position: 'relative',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <span style={{ fontSize: '0.9rem', fontWeight: isSelected || isDayToday ? 'bold' : 'normal' }}>
                                    {format(day, 'd')}
                                </span>
                                {hasExp && (
                                    <div style={{
                                        width: '4px',
                                        height: '4px',
                                        borderRadius: '50%',
                                        backgroundColor: isSelected ? 'var(--bg-primary)' : 'var(--accent-secondary)',
                                        marginTop: '2px'
                                    }} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Selected Date Details */}
            <div className="animate-fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 className="text-md font-bold" style={{ margin: 0 }}>
                        {format(selectedDate, 'MMMM d, yyyy')}
                    </h3>
                    <button
                        onClick={() => setIsAddingExpense(true)}
                        className="btn btn-primary"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                        <Plus size={16} style={{ marginRight: '4px' }} />
                        Add
                    </button>
                </div>

                {expensesForSelectedDate.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                        <p className="text-muted">No expenses for this day.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                        {expensesForSelectedDate.map(expense => (
                            <div key={expense.id} className="card" style={{ padding: '1rem', marginBottom: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                                        {expense.category}
                                        {expense.subcategory && (
                                            <span style={{ fontWeight: '400', opacity: 0.7 }}> • {expense.subcategory}</span>
                                        )}
                                    </div>
                                    <div className="text-sm text-muted">{expense.note || 'No note'}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                        ${expense.amount.toFixed(2)}
                                    </div>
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
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
