import { useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { startOfMonth, isSameMonth } from 'date-fns';

export default function BudgetProgress() {
    const { expenses, budgets } = useExpenses();

    const budgetStatus = useMemo(() => {
        const now = new Date();
        const startOfThisMonth = startOfMonth(now);

        // Calculate spending per category for THIS MONTH only
        const currentMonthSpending = expenses.reduce((acc, exp) => {
            const expDate = new Date(exp.date);
            if (isSameMonth(expDate, now)) {
                acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            }
            return acc;
        }, {});

        // Map budgets to status
        return Object.entries(budgets).map(([category, limit]) => {
            const spent = currentMonthSpending[category] || 0;
            const percentage = Math.min((spent / limit) * 100, 100);

            let color = 'var(--accent-success, #a6e3a1)'; // Green
            if (percentage >= 100) {
                color = 'var(--accent-danger, #f38ba8)'; // Red
            } else if (percentage >= 80) {
                color = 'var(--accent-warning, #fab387)'; // Yellow/Orange
            }

            return {
                category,
                limit,
                spent,
                percentage,
                color,
                isOver: spent > limit
            };
        }).sort((a, b) => b.percentage - a.percentage); // Sort by highest usage
    }, [expenses, budgets]);

    if (budgetStatus.length === 0) {
        return null;
    }

    return (
        <div className="card" style={{ marginTop: '1rem' }}>
            <h3 className="text-md font-bold mb-4">Monthly Budgets</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
                {budgetStatus.map(item => (
                    <div key={item.category}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.9rem' }}>
                            <span style={{ fontWeight: '500' }}>{item.category}</span>
                            <span className={item.isOver ? 'text-danger' : 'text-muted'}>
                                ${item.spent.toFixed(0)} / ${item.limit}
                            </span>
                        </div>
                        <div style={{
                            height: '8px',
                            background: 'var(--bg-secondary)',
                            borderRadius: '4px',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                height: '100%',
                                width: `${item.percentage}%`,
                                background: item.color,
                                transition: 'width 0.3s ease'
                            }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
