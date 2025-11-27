import { useState } from 'react';
import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import AddExpenseForm from './components/AddExpenseForm';
import ExpenseList from './components/ExpenseList';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import RecurringExpenses from './components/RecurringExpenses';
import SavingGoals from './components/SavingGoals';
import { LayoutDashboard, PlusCircle, List, Calendar, Repeat, Target, Sun, Moon } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState('list');
  const { theme, toggleTheme } = useExpenses();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'add':
        return <AddExpenseForm onSuccess={() => setActiveTab('list')} />;
      case 'list':
        return <ExpenseList />;
      case 'calendar':
        return <CalendarView />;
      case 'recurring':
        return <RecurringExpenses />;
      case 'goals':
        return <SavingGoals />;
      default:
        return <ExpenseList />;
    }
  };

  return (
    <div className="app-container">
      <header className="glass" style={{
        padding: '1rem',
        textAlign: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid var(--border-glass)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ width: '40px' }}></div> {/* Spacer for centering */}
        <h1 style={{ fontSize: '1.25rem', margin: 0, background: 'linear-gradient(to right, #89b4fa, #cba6f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Expense Tracker
        </h1>
        <button
          onClick={toggleTheme}
          className="btn-icon"
          style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      <main className="container animate-fade-in">
        {renderContent()}
      </main>

      <nav className="glass" style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '95%',
        maxWidth: '450px',
        borderRadius: '24px',
        display: 'flex',
        justifyContent: 'space-around',
        padding: '0.75rem',
        zIndex: 100,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
      }}>
        <NavButton
          active={activeTab === 'list'}
          onClick={() => setActiveTab('list')}
          icon={<List size={24} />}
          label="List"
        />
        <NavButton
          active={activeTab === 'calendar'}
          onClick={() => setActiveTab('calendar')}
          icon={<Calendar size={24} />}
          label="Calendar"
        />
        <NavButton
          active={activeTab === 'add'}
          onClick={() => setActiveTab('add')}
          icon={<PlusCircle size={24} />}
          label="Add"
        />
        <NavButton
          active={activeTab === 'recurring'}
          onClick={() => setActiveTab('recurring')}
          icon={<Repeat size={24} />}
          label="Recurring"
        />
        <NavButton
          active={activeTab === 'goals'}
          onClick={() => setActiveTab('goals')}
          icon={<Target size={24} />}
          label="Goals"
        />
        <NavButton
          active={activeTab === 'dashboard'}
          onClick={() => setActiveTab('dashboard')}
          icon={<LayoutDashboard size={24} />}
          label="Insights"
        />
      </nav>
    </div>
  );
}

function App() {
  return (
    <ExpenseProvider>
      <AppContent />
    </ExpenseProvider>
  );
}

function NavButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'rgba(137, 180, 250, 0.15)' : 'transparent',
        border: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
        cursor: 'pointer',
        width: '64px',
        padding: '8px',
        borderRadius: '16px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: active ? 'translateY(-2px)' : 'none'
      }}
    >
      {icon}
      <span style={{ fontSize: '0.75rem', fontWeight: active ? '600' : '500' }}>{label}</span>
    </button>
  );
}

export default App;
