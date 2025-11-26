import { useExpenses } from '../context/ExpenseContext';
import { Trophy, Flame, Shield, Lock, Unlock } from 'lucide-react';

export default function GamificationHub() {
    const { gamification, achievements } = useExpenses();

    return (
        <div className="card animate-fade-in" style={{ background: 'linear-gradient(135deg, rgba(137, 180, 250, 0.1), rgba(203, 166, 247, 0.1))', border: '1px solid var(--accent-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="text-md font-bold" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Trophy size={20} color="var(--accent-quaternary)" />
                    Achievements
                </h3>
                <div className="text-sm text-muted">
                    {gamification.unlockedAchievements.length} / {achievements.length} Unlocked
                </div>
            </div>

            {/* Streaks */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="glass-panel" style={{ padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>
                        <Flame size={24} color={gamification.loggingStreak > 0 ? '#fab387' : '#45475a'} />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        {gamification.loggingStreak}
                    </div>
                    <div className="text-xs text-muted">Day Streak</div>
                </div>
                <div className="glass-panel" style={{ padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>
                        <Shield size={24} color={gamification.budgetStreak > 0 ? '#a6e3a1' : '#45475a'} />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        {gamification.budgetStreak}
                    </div>
                    <div className="text-xs text-muted">Budget Streak</div>
                </div>
            </div>

            {/* Achievements List */}
            <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {achievements.map(ach => {
                    const isUnlocked = gamification.unlockedAchievements.includes(ach.id);
                    return (
                        <div
                            key={ach.id}
                            className="glass-panel"
                            style={{
                                minWidth: '140px',
                                padding: '1rem',
                                borderRadius: '12px',
                                opacity: isUnlocked ? 1 : 0.6,
                                border: isUnlocked ? '1px solid var(--accent-tertiary)' : '1px solid transparent',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center'
                            }}
                        >
                            <div style={{ fontSize: '2rem', marginBottom: '0.5rem', filter: isUnlocked ? 'none' : 'grayscale(100%)' }}>
                                {ach.icon}
                            </div>
                            <div style={{ fontWeight: '600', fontSize: '0.8rem', marginBottom: '4px' }}>
                                {ach.title}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                {ach.description}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
