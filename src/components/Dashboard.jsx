import { useMemo, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, LineElement, PointElement } from 'chart.js';
import { Doughnut, Line, Bar } from 'react-chartjs-2';
import { startOfDay, startOfWeek, startOfMonth, subMonths, subDays, isSameMonth, isSameWeek, isSameDay, isAfter, format, eachDayOfInterval } from 'date-fns';
import { Settings } from 'lucide-react';
import BudgetProgress from './BudgetProgress';
import BudgetSettings from './BudgetSettings';
import GamificationHub from './GamificationHub';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, LineElement, PointElement);

export default function Dashboard() {
  const { expenses, getExpensesByCategory } = useExpenses();
  const [showBudgetSettings, setShowBudgetSettings] = useState(false);

  const categoryData = getExpensesByCategory();
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

  // Prepare Chart Data
  const doughnutData = {
    labels: Object.keys(categoryData),
    datasets: [
      {
        data: Object.values(categoryData),
        backgroundColor: [
          '#89b4fa', '#f38ba8', '#a6e3a1', '#fab387', '#cba6f7', '#f9e2af', '#94e2d5', '#eba0ac'
        ],
        borderWidth: 0,
        hoverOffset: 4
      },
    ],
  };

  const chartOptions = {
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#a6adc8',
          font: { family: 'Inter', size: 12 },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(30, 30, 46, 0.9)',
        titleColor: '#cdd6f4',
        bodyColor: '#a6adc8',
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        boxPadding: 4
      }
    }
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(30, 30, 46, 0.9)',
        titleColor: '#cdd6f4',
        bodyColor: '#a6adc8',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => `$${context.parsed.y.toFixed(2)}`
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(166, 173, 200, 0.1)',
          drawBorder: false
        },
        ticks: {
          color: '#a6adc8',
          font: { family: 'Inter', size: 10 },
          maxRotation: 45,
          minRotation: 45
        }
      },
      y: {
        grid: {
          color: 'rgba(166, 173, 200, 0.1)',
          drawBorder: false
        },
        ticks: {
          color: '#a6adc8',
          font: { family: 'Inter', size: 11 },
          callback: (value) => `$${value}`
        },
        beginAtZero: true
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(30, 30, 46, 0.9)',
        titleColor: '#cdd6f4',
        bodyColor: '#a6adc8',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => `$${context.parsed.y.toFixed(2)}`
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#a6adc8',
          font: { family: 'Inter', size: 11 }
        }
      },
      y: {
        grid: {
          color: 'rgba(166, 173, 200, 0.1)',
          drawBorder: false
        },
        ticks: {
          color: '#a6adc8',
          font: { family: 'Inter', size: 11 },
          callback: (value) => `$${value}`
        },
        beginAtZero: true
      }
    }
  };

  // Advanced Stats
  const stats = useMemo(() => {
    const now = new Date();
    const startOfToday = startOfDay(now);
    const startOfThisWeek = startOfWeek(now);
    const startOfThisMonth = startOfMonth(now);
    const startOfLastMonth = startOfMonth(subMonths(now, 1));
    const endOfLastMonth = startOfThisMonth;

    let today = 0;
    let week = 0;
    let month = 0;
    let lastMonth = 0;

    expenses.forEach(exp => {
      const date = new Date(exp.date);
      const amount = exp.amount;

      if (isAfter(date, startOfToday) || isSameDay(date, startOfToday)) {
        today += amount;
      }
      if (isAfter(date, startOfThisWeek) || isSameWeek(date, startOfThisWeek)) {
        week += amount;
      }
      if (isAfter(date, startOfThisMonth) || isSameMonth(date, startOfThisMonth)) {
        month += amount;
      }
      if (isAfter(date, startOfLastMonth) && date < endOfLastMonth) {
        lastMonth += amount;
      }
    });

    return { today, week, month, lastMonth };
  }, [expenses]);

  // Emotion Analytics
  const emotionStats = useMemo(() => {
    const emotionData = {
      'Needed': { total: 0, count: 0, color: '#89b4fa' },
      'Impulse': { total: 0, count: 0, color: '#fab387' },
      'Regret': { total: 0, count: 0, color: '#f38ba8' },
      'Happy': { total: 0, count: 0, color: '#a6e3a1' }
    };

    expenses.forEach(exp => {
      if (exp.emotion && emotionData[exp.emotion]) {
        emotionData[exp.emotion].total += exp.amount;
        emotionData[exp.emotion].count += 1;
      }
    });

    return emotionData;
  }, [expenses]);

  // Prepare Emotion Chart Data
  const emotionChartData = {
    labels: Object.keys(emotionStats),
    datasets: [
      {
        data: Object.values(emotionStats).map(e => e.total),
        backgroundColor: Object.values(emotionStats).map(e => e.color),
        borderWidth: 0,
        hoverOffset: 4
      },
    ],
  };

  // Daily Spending Data (Last 30 Days)
  const dailySpendingData = useMemo(() => {
    const now = new Date();
    const last30Days = eachDayOfInterval({
      start: subDays(now, 29),
      end: now
    });

    const dailyTotals = last30Days.map(day => {
      const dayTotal = expenses
        .filter(exp => isSameDay(new Date(exp.date), day))
        .reduce((sum, exp) => sum + exp.amount, 0);
      return {
        date: day,
        total: dayTotal
      };
    });

    return {
      labels: dailyTotals.map(d => format(d.date, 'MMM d')),
      datasets: [
        {
          label: 'Daily Spending',
          data: dailyTotals.map(d => d.total),
          borderColor: '#89b4fa',
          backgroundColor: 'rgba(137, 180, 250, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#89b4fa',
          pointBorderColor: '#1e1e2e',
          pointBorderWidth: 2
        }
      ]
    };
  }, [expenses]);

  // Weekly Spending Data (Last 4 Weeks)
  const weeklySpendingData = useMemo(() => {
    const now = new Date();
    const weeks = [];

    for (let i = 3; i >= 0; i--) {
      const weekStart = startOfWeek(subDays(now, i * 7));
      const weekTotal = expenses
        .filter(exp => isSameWeek(new Date(exp.date), weekStart))
        .reduce((sum, exp) => sum + exp.amount, 0);

      weeks.push({
        label: i === 0 ? 'This Week' : `${i + 1} Week${i > 0 ? 's' : ''} Ago`,
        total: weekTotal
      });
    }

    return {
      labels: weeks.map(w => w.label),
      datasets: [
        {
          label: 'Weekly Spending',
          data: weeks.map(w => w.total),
          backgroundColor: ['#f38ba8', '#fab387', '#a6e3a1', '#89b4fa'],
          borderWidth: 0,
          borderRadius: 8
        }
      ]
    };
  }, [expenses]);

  if (expenses.length === 0) {
    return (
      <div className="card animate-fade-in" style={{ textAlign: 'center', padding: '3rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💸</div>
        <h3 className="text-muted">No expenses yet</h3>
        <p className="text-muted">Add your first expense to see insights!</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {showBudgetSettings && <BudgetSettings onClose={() => setShowBudgetSettings(false)} />}

      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Overview</h2>
        <button
          onClick={() => setShowBudgetSettings(true)}
          className="btn btn-secondary btn-icon"
          title="Budget Settings"
        >
          <Settings size={20} />
        </button>
      </div>

      <GamificationHub />

      {/* Quick Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card animate-fade-in stagger-1" style={{ padding: '1.25rem', marginBottom: 0 }}>
          <div className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>Today</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent-primary)' }}>
            ${stats.today.toFixed(2)}
          </div>
        </div>
        <div className="card animate-fade-in stagger-2" style={{ padding: '1.25rem', marginBottom: 0 }}>
          <div className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>This Week</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>
            ${stats.week.toFixed(2)}
          </div>
        </div>
        <div className="card animate-fade-in stagger-3" style={{ padding: '1.25rem', marginBottom: 0 }}>
          <div className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>This Month</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent-tertiary)' }}>
            ${stats.month.toFixed(2)}
          </div>
        </div>
        <div className="card animate-fade-in stagger-4" style={{ padding: '1.25rem', marginBottom: 0 }}>
          <div className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>Last Month</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-secondary)' }}>
            ${stats.lastMonth.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="card animate-fade-in stagger-1">
        <h2 className="text-lg font-bold mb-2">Total Spent</h2>
        <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '-1px' }}>
          ${totalExpenses.toFixed(2)}
        </div>
      </div>

      <div className="animate-fade-in stagger-2">
        <BudgetProgress />
      </div>

      <div className="card animate-fade-in stagger-3">
        <h3 className="text-md font-bold mb-4">Expenses by Category</h3>
        <div style={{ height: '300px', display: 'flex', justifyContent: 'center', position: 'relative' }}>
          <Doughnut data={doughnutData} options={chartOptions} />
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)', // Center based on container
            marginTop: '-20px', // Adjust for legend height
            textAlign: 'center',
            pointerEvents: 'none'
          }}>
            <div className="text-muted text-sm">Total</div>
            <div style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>${totalExpenses.toFixed(0)}</div>
          </div>
        </div>
      </div>

      {/* Daily Spending Trends */}
      <div className="card animate-fade-in stagger-4">
        <h3 className="text-md font-bold mb-4">Daily Spending Trends (Last 30 Days)</h3>
        <div style={{ height: '250px' }}>
          <Line data={dailySpendingData} options={lineChartOptions} />
        </div>
      </div>

      {/* Week-to-Week Comparison */}
      <div className="card animate-fade-in stagger-5">
        <h3 className="text-md font-bold mb-4">Week-to-Week Comparison</h3>
        <div style={{ height: '250px' }}>
          <Bar data={weeklySpendingData} options={barChartOptions} />
        </div>
      </div>

      {/* Emotion Analytics Section */}
      <div className="card animate-fade-in stagger-6">
        <h3 className="text-md font-bold mb-4">Spending by Emotion</h3>
        <div style={{ height: '300px', display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <Doughnut data={emotionChartData} options={chartOptions} />
        </div>

        {/* Emotion Breakdown Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {Object.entries(emotionStats).map(([emotion, data]) => (
            <div
              key={emotion}
              className="glass-panel"
              style={{
                padding: '1rem',
                borderRadius: '12px',
                borderLeft: `4px solid ${data.color}`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{emotion}</div>
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: data.color, marginBottom: '4px' }}>
                ${data.total.toFixed(2)}
              </div>
              <div className="text-xs text-muted">
                {data.count} {data.count === 1 ? 'expense' : 'expenses'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
