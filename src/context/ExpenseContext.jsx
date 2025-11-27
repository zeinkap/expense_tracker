import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { isSameDay, subDays, startOfDay, isAfter, addDays, addWeeks, addMonths, addYears, isBefore } from 'date-fns';
import confetti from 'canvas-confetti';

const ExpenseContext = createContext();

export const useExpenses = () => {
    const context = useContext(ExpenseContext);
    if (!context) {
        throw new Error('useExpenses must be used within an ExpenseProvider');
    }
    return context;
};

const ACHIEVEMENTS = [
    { id: 'log_streak_3', title: 'Consistency is Key', description: 'Log expenses for 3 days in a row', icon: '🔥', condition: (g) => g.loggingStreak >= 3 },
    { id: 'log_streak_7', title: 'On Fire!', description: 'Log expenses for 7 days in a row', icon: '🚀', condition: (g) => g.loggingStreak >= 7 },
    { id: 'budget_streak_3', title: 'Budget Master', description: 'Stay under daily budget for 3 days', icon: '🛡️', condition: (g) => g.budgetStreak >= 3 },
    { id: 'budget_streak_7', title: 'Financial Guru', description: 'Stay under daily budget for 7 days', icon: '👑', condition: (g) => g.budgetStreak >= 7 },
    { id: 'first_expense', title: 'First Step', description: 'Log your first expense', icon: '🌱', condition: (g) => true }, // Special case handled on add
];

export const ExpenseProvider = ({ children }) => {
    const [expenses, setExpenses] = useState(() => {
        const saved = localStorage.getItem('expenses');
        return saved ? JSON.parse(saved) : [];
    });

    const [budgets, setBudgets] = useState(() => {
        const saved = localStorage.getItem('budgets');
        return saved ? JSON.parse(saved) : {};
    });

    const [dailyBudget, setDailyBudget] = useState(() => {
        const saved = localStorage.getItem('dailyBudget');
        return saved ? parseFloat(saved) : 0;
    });

    const [gamification, setGamification] = useState(() => {
        const saved = localStorage.getItem('gamification');
        return saved ? JSON.parse(saved) : {
            loggingStreak: 0,
            lastLogDate: null,
            budgetStreak: 0,
            lastBudgetCheckDate: null,
            unlockedAchievements: []
        };
    });

    const [recurringExpenses, setRecurringExpenses] = useState(() => {
        const saved = localStorage.getItem('recurringExpenses');
        return saved ? JSON.parse(saved) : [];
    });

    const [savingGoals, setSavingGoals] = useState(() => {
        const saved = localStorage.getItem('savingGoals');
        return saved ? JSON.parse(saved) : [];
    });

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('theme') || 'dark';
    });

    const [celebrationHistory, setCelebrationHistory] = useState(() => {
        const saved = localStorage.getItem('celebrationHistory');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    }, [expenses]);

    useEffect(() => {
        localStorage.setItem('budgets', JSON.stringify(budgets));
    }, [budgets]);

    useEffect(() => {
        localStorage.setItem('dailyBudget', dailyBudget.toString());
    }, [dailyBudget]);

    useEffect(() => {
        localStorage.setItem('gamification', JSON.stringify(gamification));
    }, [gamification]);

    useEffect(() => {
        localStorage.setItem('recurringExpenses', JSON.stringify(recurringExpenses));
    }, [recurringExpenses]);

    useEffect(() => {
        localStorage.setItem('savingGoals', JSON.stringify(savingGoals));
    }, [savingGoals]);

    useEffect(() => {
        localStorage.setItem('theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('celebrationHistory', JSON.stringify(celebrationHistory));
    }, [celebrationHistory]);

    // Check streaks on load and when expenses change
    useEffect(() => {
        checkStreaks();
    }, [expenses, dailyBudget]);

    const checkStreaks = () => {
        const today = new Date();
        const startOfToday = startOfDay(today);

        setGamification(prev => {
            let newState = { ...prev };
            let changed = false;

            // 1. Logging Streak Logic
            // We need to find the most recent expense date
            if (expenses.length > 0) {
                const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
                const lastExpenseDate = new Date(sortedExpenses[0].date);

                if (isSameDay(lastExpenseDate, today)) {
                    // Logged today. If lastLogDate was yesterday, streak increments. 
                    // If lastLogDate was today, no change.
                    // If lastLogDate was before yesterday, streak resets to 1 (today).

                    const lastLog = prev.lastLogDate ? new Date(prev.lastLogDate) : null;

                    if (!lastLog || !isSameDay(lastLog, today)) {
                        // Haven't processed today's streak update yet
                        if (lastLog && isSameDay(lastLog, subDays(today, 1))) {
                            newState.loggingStreak += 1;
                        } else if (!lastLog || !isSameDay(lastLog, today)) {
                            // If no last log, or last log was not yesterday (and not today), reset/start at 1
                            // But wait, if we have expenses from yesterday, we should have caught it?
                            // Let's simplify: check if we have expenses for yesterday.
                            const hasYesterday = expenses.some(e => isSameDay(new Date(e.date), subDays(today, 1)));
                            if (hasYesterday) {
                                // We might have missed an update or it's a reload. 
                                // Ideally we trust the stored streak unless we detect a break.
                                // For robustness: if stored lastLogDate is < yesterday, reset.
                                if (lastLog && isAfter(subDays(today, 1), lastLog)) {
                                    newState.loggingStreak = 1;
                                } else if (!lastLog) {
                                    newState.loggingStreak = 1;
                                }
                                // If lastLog was yesterday, we incremented already? 
                                // We need to mark today as logged.
                            } else {
                                // No expense yesterday, so streak is 1 (today)
                                newState.loggingStreak = 1;
                            }
                        }
                        newState.lastLogDate = today.toISOString();
                        changed = true;
                    }
                } else {
                    // No expense today yet.
                    // Check if we missed yesterday.
                    const lastLog = prev.lastLogDate ? new Date(prev.lastLogDate) : null;
                    if (lastLog && isAfter(subDays(today, 1), lastLog)) {
                        newState.loggingStreak = 0;
                        changed = true;
                    }
                }
            }

            // 2. Budget Streak Logic
            // Check yesterday's spending vs daily budget
            // We only update this once per day (for the previous day)
            if (dailyBudget > 0) {
                const lastCheck = prev.lastBudgetCheckDate ? new Date(prev.lastBudgetCheckDate) : null;

                // If we haven't checked for yesterday yet
                if (!lastCheck || !isSameDay(lastCheck, subDays(today, 1))) {
                    // Calculate yesterday's spending
                    const yesterday = subDays(today, 1);
                    const yesterdaySpending = expenses
                        .filter(e => isSameDay(new Date(e.date), yesterday))
                        .reduce((sum, e) => sum + e.amount, 0);

                    if (yesterdaySpending <= dailyBudget) {
                        // Success! But only if we actually tracked something or if explicit "0 spending" counts?
                        // Let's say 0 spending counts as under budget.
                        // But we need to ensure the user was active? Maybe not.
                        // Let's keep it simple: if yesterday <= budget, increment.

                        // Only increment if we haven't already done so for yesterday
                        // We use lastBudgetCheckDate to track the last "successful" check?
                        // Actually, let's just track the last time we ran this logic.

                        // Wait, if I open the app today, I check yesterday.
                        // If I open it tomorrow, I check today (which becomes yesterday).
                        // So we just need to know "when was the last streak update".

                        // If last update was < yesterday, we might have missed days.
                        // If we missed days, we need to check each missed day? Too complex.
                        // Simple version: If last check was NOT yesterday, reset or check just yesterday.

                        // Let's just check yesterday. If success, increment. If fail, reset.
                        // But we only do this ONCE per day.

                        // Store "last processed date" for budget streak.
                        // If last processed date != yesterday, we process yesterday.

                        // Actually, simpler:
                        // If lastBudgetCheckDate is before yesterday, we missed checks -> reset to 0 (or 1 if yesterday passed).
                        // If lastBudgetCheckDate is yesterday, we already checked yesterday.

                        // Let's use a dedicated "lastStreakUpdate" date.
                        const lastUpdate = prev.lastBudgetCheckDate ? new Date(prev.lastBudgetCheckDate) : null;

                        if (!lastUpdate || isAfter(yesterday, lastUpdate)) {
                            // We haven't processed yesterday yet.
                            if (yesterdaySpending <= dailyBudget) {
                                // Check if we also passed the day before? 
                                // If lastUpdate was 2 days ago, we are good.
                                // If lastUpdate was 3 days ago, we missed a day.
                                if (lastUpdate && isAfter(subDays(yesterday, 1), lastUpdate)) {
                                    newState.budgetStreak = 1; // Reset because we missed in between
                                } else {
                                    newState.budgetStreak += 1;
                                }
                            } else {
                                newState.budgetStreak = 0;
                            }
                            newState.lastBudgetCheckDate = yesterday.toISOString();
                            changed = true;
                        }
                    }
                }
            }

            // 3. Achievements
            ACHIEVEMENTS.forEach(ach => {
                if (!newState.unlockedAchievements.includes(ach.id)) {
                    if (ach.condition(newState)) {
                        newState.unlockedAchievements.push(ach.id);
                        changed = true;
                        // Trigger confetti
                        confetti({
                            particleCount: 100,
                            spread: 70,
                            origin: { y: 0.6 }
                        });
                    }
                }
            });

            return changed ? newState : prev;
        });
    };

    const addExpense = (expense) => {
        const newExpense = {
            id: uuidv4(),
            date: new Date().toISOString(),
            ...expense,
            amount: parseFloat(expense.amount)
        };
        setExpenses(prev => [newExpense, ...prev]);

        // Check for "First Expense" achievement immediately
        setGamification(prev => {
            if (!prev.unlockedAchievements.includes('first_expense')) {
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                return {
                    ...prev,
                    unlockedAchievements: [...prev.unlockedAchievements, 'first_expense']
                };
            }
            return prev;
        });
    };

    const editExpense = (id, updatedExpense) => {
        setExpenses(prev => prev.map(exp =>
            exp.id === id ? { ...exp, ...updatedExpense, amount: parseFloat(updatedExpense.amount) } : exp
        ));
    };

    const deleteExpense = (id) => {
        setExpenses(prev => prev.filter(exp => exp.id !== id));
    };

    const updateBudget = (category, amount) => {
        setBudgets(prev => ({
            ...prev,
            [category]: parseFloat(amount)
        }));
    };

    const updateDailyBudget = (amount) => {
        setDailyBudget(parseFloat(amount));
    };

    const getExpensesByCategory = () => {
        return expenses.reduce((acc, curr) => {
            acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
            return acc;
        }, {});
    };

    const getRecentExpenses = (limit = 50) => {
        return [...expenses]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    };

    // Recurring Expense Functions
    const addRecurringExpense = (recurringExpense) => {
        const newRecurring = {
            id: uuidv4(),
            ...recurringExpense,
            amount: parseFloat(recurringExpense.amount),
            isActive: true,
            createdAt: new Date().toISOString()
        };
        setRecurringExpenses(prev => [...prev, newRecurring]);
    };

    const editRecurringExpense = (id, updatedRecurring) => {
        setRecurringExpenses(prev => prev.map(rec =>
            rec.id === id ? { ...rec, ...updatedRecurring, amount: parseFloat(updatedRecurring.amount) } : rec
        ));
    };

    const deleteRecurringExpense = (id) => {
        setRecurringExpenses(prev => prev.filter(rec => rec.id !== id));
    };

    const toggleRecurringExpense = (id) => {
        setRecurringExpenses(prev => prev.map(rec =>
            rec.id === id ? { ...rec, isActive: !rec.isActive } : rec
        ));
    };

    const calculateNextDueDate = (recurring) => {
        const currentDue = new Date(recurring.nextDueDate);

        switch (recurring.frequency) {
            case 'weekly':
                return addWeeks(currentDue, 1).toISOString();
            case 'biweekly':
                return addWeeks(currentDue, 2).toISOString();
            case 'monthly':
                return addMonths(currentDue, 1).toISOString();
            case 'yearly':
                return addYears(currentDue, 1).toISOString();
            default:
                return currentDue.toISOString();
        }
    };



    // Saving Goals Functions
    const addSavingGoal = (goal) => {
        const newGoal = {
            id: uuidv4(),
            ...goal,
            currentAmount: goal.currentAmount ? parseFloat(goal.currentAmount) : 0,
            targetAmount: parseFloat(goal.targetAmount)
        };
        setSavingGoals(prev => [...prev, newGoal]);
    };

    const editSavingGoal = (id, updatedGoal) => {
        setSavingGoals(prev => prev.map(goal =>
            goal.id === id ? {
                ...goal,
                ...updatedGoal,
                targetAmount: parseFloat(updatedGoal.targetAmount),
                currentAmount: updatedGoal.currentAmount !== undefined ? parseFloat(updatedGoal.currentAmount) : goal.currentAmount
            } : goal
        ));
    };

    const deleteSavingGoal = (id) => {
        setSavingGoals(prev => prev.filter(goal => goal.id !== id));
    };

    const updateSavingGoalAmount = (id, amount) => {
        setSavingGoals(prev => prev.map(goal =>
            goal.id === id ? { ...goal, currentAmount: parseFloat(amount) } : goal
        ));
    };

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const addCelebration = (goal) => {
        setCelebrationHistory(prev => {
            // Check if this specific goal completion is already recorded (to prevent duplicates)
            // We'll use a combination of goal ID and a recent timestamp check or just rely on the caller to only call this once
            // For now, we'll just add it. The caller (SavingGoals) handles the "only once" logic.
            const newCelebration = {
                id: uuidv4(),
                goalId: goal.id,
                goalTitle: goal.title,
                targetAmount: goal.targetAmount,
                completedDate: new Date().toISOString(),
                goalColor: goal.color
            };
            return [newCelebration, ...prev];
        });
    };

    const checkAndGenerateRecurringExpenses = () => {
        setRecurringExpenses(currentRecurring => {
            const today = startOfDay(new Date());
            const expensesToAdd = [];
            const updatedRecurring = [];

            currentRecurring.forEach(recurring => {
                if (!recurring.isActive) {
                    updatedRecurring.push(recurring);
                    return;
                }

                const dueDate = startOfDay(new Date(recurring.nextDueDate));

                // If due date is today or in the past, generate expense
                if (isSameDay(dueDate, today) || isBefore(dueDate, today)) {
                    // Create the expense
                    expensesToAdd.push({
                        amount: recurring.amount,
                        category: recurring.category,
                        subcategory: recurring.subcategory || '',
                        note: recurring.note || '',
                        paymentMethod: recurring.paymentMethod || 'Cash',
                        emotion: '',
                        date: dueDate.toISOString()
                    });

                    // Update next due date
                    updatedRecurring.push({
                        ...recurring,
                        nextDueDate: calculateNextDueDate(recurring)
                    });
                } else {
                    updatedRecurring.push(recurring);
                }
            });

            // Add all generated expenses
            if (expensesToAdd.length > 0) {
                setExpenses(prev => [
                    ...expensesToAdd.map(exp => ({
                        id: uuidv4(),
                        ...exp,
                        amount: parseFloat(exp.amount)
                    })),
                    ...prev
                ]);
            }

            // Return updated recurring expenses if changed
            return JSON.stringify(updatedRecurring) !== JSON.stringify(currentRecurring)
                ? updatedRecurring
                : currentRecurring;
        });
    };

    // Check for recurring expenses on load and daily
    useEffect(() => {
        checkAndGenerateRecurringExpenses();

        // Check once per day
        const interval = setInterval(() => {
            checkAndGenerateRecurringExpenses();
        }, 1000 * 60 * 60); // Check every hour

        return () => clearInterval(interval);
    }, []); // Run only on mount and set up interval

    return (
        <ExpenseContext.Provider value={{
            expenses,
            budgets,
            dailyBudget,
            gamification,
            achievements: ACHIEVEMENTS,
            recurringExpenses,
            addExpense,
            editExpense,
            deleteExpense,
            updateBudget,
            updateDailyBudget,
            getExpensesByCategory,
            getRecentExpenses,
            addRecurringExpense,
            editRecurringExpense,
            deleteRecurringExpense,
            toggleRecurringExpense,
            savingGoals,
            addSavingGoal,
            editSavingGoal,
            deleteSavingGoal,
            updateSavingGoalAmount,
            updateSavingGoalAmount,
            theme,
            toggleTheme,
            celebrationHistory,
            addCelebration
        }}>
            {children}
        </ExpenseContext.Provider>
    );
};
