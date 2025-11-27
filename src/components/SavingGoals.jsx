import { useState, useEffect, useRef } from 'react';
import { useExpenses } from '../context/ExpenseContext';

import { Plus, Trash2, Edit2, Target, DollarSign, Calendar as CalendarIcon, Save, Trophy, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import ConfirmDialog from './ConfirmDialog';
import InputDialog from './InputDialog';
import Toast from './Toast';
import confetti from 'canvas-confetti';

export default function SavingGoals() {
    const { savingGoals, addSavingGoal, editSavingGoal, deleteSavingGoal, updateSavingGoalAmount, celebrationHistory, addCelebration } = useExpenses();
    const [showForm, setShowForm] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState({ show: false, goalId: null, goalTitle: '' });
    const [fundDialog, setFundDialog] = useState({ show: false, goalId: null, goalTitle: '', currentAmount: 0, isWithdraw: false });
    const [toast, setToast] = useState({ show: false, message: '' });
    const previousGoalsRef = useRef({});
    const [formData, setFormData] = useState({
        title: '',
        targetAmount: '',
        currentAmount: '',
        deadline: '',
        color: '#89b4fa'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingId) {
            editSavingGoal(editingId, formData);
        } else {
            addSavingGoal(formData);
        }
        resetForm();
    };

    const resetForm = () => {
        setFormData({
            title: '',
            targetAmount: '',
            currentAmount: '',
            deadline: '',
            color: '#89b4fa'
        });
        setShowForm(false);
        setEditingId(null);
    };

    const handleEdit = (goal) => {
        setFormData({
            title: goal.title,
            targetAmount: goal.targetAmount,
            currentAmount: goal.currentAmount,
            deadline: goal.deadline || '',
            color: goal.color || '#89b4fa'
        });
        setEditingId(goal.id);
        setShowForm(true);
    };

    const handleAddFunds = (id, currentAmount, amountToAdd) => {
        const newAmount = currentAmount + parseFloat(amountToAdd);
        updateSavingGoalAmount(id, newAmount);
    };

    const handleDeleteClick = (goal) => {
        setDeleteConfirm({ show: true, goalId: goal.id, goalTitle: goal.title });
    };

    const handleDeleteConfirm = () => {
        deleteSavingGoal(deleteConfirm.goalId);
        setDeleteConfirm({ show: false, goalId: null, goalTitle: '' });
    };

    const handleDeleteCancel = () => {
        setDeleteConfirm({ show: false, goalId: null, goalTitle: '' });
    };

    const handleAddFundsClick = (goal) => {
        setFundDialog({ show: true, goalId: goal.id, goalTitle: goal.title, currentAmount: goal.currentAmount, isWithdraw: false });
    };

    const handleWithdrawClick = (goal) => {
        setFundDialog({ show: true, goalId: goal.id, goalTitle: goal.title, currentAmount: goal.currentAmount, isWithdraw: true });
    };

    const handleFundConfirm = (amount) => {
        const numAmount = parseFloat(amount);
        if (!isNaN(numAmount) && numAmount > 0) {
            const newAmount = fundDialog.isWithdraw
                ? fundDialog.currentAmount - numAmount
                : fundDialog.currentAmount + numAmount;
            updateSavingGoalAmount(fundDialog.goalId, Math.max(0, newAmount));
        }
        setFundDialog({ show: false, goalId: null, goalTitle: '', currentAmount: 0, isWithdraw: false });
    };

    const handleFundCancel = () => {
        setFundDialog({ show: false, goalId: null, goalTitle: '', currentAmount: 0, isWithdraw: false });
    };

    // Confetti celebration when goal is reached
    useEffect(() => {
        savingGoals.forEach(goal => {
            const wasCompleted = previousGoalsRef.current[goal.id]?.completed;
            const isNowCompleted = goal.currentAmount >= goal.targetAmount;

            // Trigger confetti if goal just became completed AND hasn't been celebrated yet
            const alreadyCelebrated = celebrationHistory.some(h => h.goalId === goal.id);

            if (!wasCompleted && isNowCompleted && !alreadyCelebrated) {
                // Celebration confetti
                const duration = 3000;
                const animationEnd = Date.now() + duration;
                const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 2000 };

                function randomInRange(min, max) {
                    return Math.random() * (max - min) + min;
                }

                const interval = setInterval(function () {
                    const timeLeft = animationEnd - Date.now();

                    if (timeLeft <= 0) {
                        return clearInterval(interval);
                    }

                    const particleCount = 50 * (timeLeft / duration);
                    confetti(Object.assign({}, defaults, {
                        particleCount,
                        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
                    }));
                    confetti(Object.assign({}, defaults, {
                        particleCount,
                        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
                    }));
                }, 250);

                // Show toast after confetti starts (delay by 500ms)
                setTimeout(() => {
                    setToast({
                        show: true,
                        message: `🎉 Congratulations! You've reached your "${goal.title}" goal!`

                    });
                }, 500);

                // Add to celebration history
                addCelebration(goal);
            }

            // Update previous state
            previousGoalsRef.current[goal.id] = {
                completed: isNowCompleted
            };
        });
    }, [savingGoals]);

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Target size={24} className="text-accent" />
                    Saving Goals
                </h2>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Plus size={20} />
                    New Goal
                </button>
            </div>

            {showForm && (
                <div className="card animate-fade-in" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginTop: 0, marginBottom: '1.5rem' }}>
                        {editingId ? 'Edit Goal' : 'Add New Goal'}
                    </h3>
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label">Goal Title</label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="form-input"
                                placeholder="e.g. Emergency Fund"
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="input-group">
                                <label className="input-label">Target Amount</label>
                                <div style={{ position: 'relative' }}>
                                    <DollarSign size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="0.01"
                                        value={formData.targetAmount}
                                        onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                                        className="form-input"
                                        style={{ paddingLeft: '35px' }}
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Current Saved</label>
                                <div style={{ position: 'relative' }}>
                                    <DollarSign size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={formData.currentAmount}
                                        onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                                        className="form-input"
                                        style={{ paddingLeft: '35px' }}
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="input-group">
                                <label className="input-label">Target Date (Optional)</label>
                                <input
                                    type="date"
                                    value={formData.deadline}
                                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    className="form-input"
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Color</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input
                                        type="color"
                                        value={formData.color}
                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                        style={{
                                            width: '50px',
                                            height: '42px',
                                            padding: '0',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            backgroundColor: 'transparent'
                                        }}
                                    />
                                    <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>Pick a color</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                {editingId ? 'Update Goal' : 'Create Goal'}
                            </button>
                            <button type="button" onClick={resetForm} className="btn btn-secondary" style={{ flex: 1 }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gap: '1rem' }}>
                {savingGoals.length === 0 ? (
                    <div className="glass" style={{ padding: '2rem', textAlign: 'center', opacity: 0.7 }}>
                        <Target size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>No saving goals yet. Start tracking your dreams!</p>
                    </div>
                ) : (
                    savingGoals.map(goal => {
                        const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                        return (
                            <div key={goal.id} className="glass" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    bottom: 0,
                                    width: `${progress}%`,
                                    background: goal.color || '#89b4fa',
                                    opacity: 0.1,
                                    zIndex: 0,
                                    transition: 'width 0.5s ease-out'
                                }} />

                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                        <div>
                                            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem' }}>{goal.title}</h3>
                                            {goal.deadline && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', opacity: 0.7 }}>
                                                    <CalendarIcon size={12} />
                                                    <span>Target: {format(new Date(goal.deadline), 'MMM d, yyyy')}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleEdit(goal)}
                                                className="btn-icon"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(goal)}
                                                className="btn-icon"
                                                style={{ color: '#f38ba8' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                            <span style={{ fontWeight: '600' }}>${goal.currentAmount.toFixed(2)}</span>
                                            <span style={{ opacity: 0.7 }}>of ${goal.targetAmount.toFixed(2)}</span>
                                        </div>
                                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%',
                                                width: `${progress}%`,
                                                background: goal.color || '#89b4fa',
                                                borderRadius: '4px',
                                                transition: 'width 0.5s ease-out'
                                            }} />
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem' }}
                                            onClick={() => handleAddFundsClick(goal)}
                                        >
                                            <Plus size={14} style={{ marginRight: '4px' }} /> Add Funds
                                        </button>
                                        {goal.currentAmount > 0 && (
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem' }}
                                                onClick={() => handleWithdrawClick(goal)}
                                            >
                                                <DollarSign size={14} style={{ marginRight: '4px' }} /> Withdraw
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <ConfirmDialog
                isOpen={deleteConfirm.show}
                title="Delete Goal"
                message={`Are you sure you want to delete "${deleteConfirm.goalTitle}"? This action cannot be undone.`}
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
                confirmText="Delete"
                cancelText="Cancel"
                danger={true}
            />

            <InputDialog
                isOpen={fundDialog.show}
                title={fundDialog.isWithdraw ? `Withdraw from ${fundDialog.goalTitle}` : `Add Funds to ${fundDialog.goalTitle}`}
                message={fundDialog.isWithdraw ? 'Enter the amount to withdraw:' : 'Enter the amount to add:'}
                placeholder="0.00"
                onConfirm={handleFundConfirm}
                onCancel={handleFundCancel}
                confirmText={fundDialog.isWithdraw ? 'Withdraw' : 'Add'}
                cancelText="Cancel"
                inputType="number"
            />

            {toast.show && (
                <Toast
                    message={toast.message}
                    type="success"
                    onClose={() => setToast({ show: false, message: '' })}
                    duration={5000}
                />
            )}

            {/* Celebration History Section */}
            {celebrationHistory.length > 0 && (
                <div className="glass" style={{ marginTop: '2rem', padding: '1.5rem' }}>
                    <button
                        onClick={() => setShowHistory(!showHistory)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-primary)',
                            fontSize: '1.1rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            padding: 0
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Trophy size={20} color="#f9e2af" />
                            <span>Hall of Fame</span>
                            <span style={{
                                fontSize: '0.8rem',
                                background: 'var(--bg-secondary)',
                                padding: '0.1rem 0.5rem',
                                borderRadius: '1rem',
                                opacity: 0.8
                            }}>
                                {celebrationHistory.length}
                            </span>
                        </div>
                        {showHistory ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    {showHistory && (
                        <div className="animate-fade-in" style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
                            {celebrationHistory.map(celebration => (
                                <div
                                    key={celebration.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '0.75rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        borderRadius: 'var(--radius-md)',
                                        borderLeft: `4px solid ${celebration.goalColor || '#f9e2af'}`
                                    }}
                                >
                                    <div>
                                        <div style={{ fontWeight: '500' }}>{celebration.goalTitle}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                                            {format(new Date(celebration.completedDate), 'MMM d, yyyy • h:mm a')}
                                        </div>
                                    </div>
                                    <div style={{ fontWeight: '600', color: '#a6e3a1' }}>
                                        ${parseFloat(celebration.targetAmount).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
