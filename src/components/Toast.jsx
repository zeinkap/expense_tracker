import { useEffect } from 'react';
import { X, Trophy } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose, duration = 5000 }) {
    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    const typeStyles = {
        success: {
            background: 'linear-gradient(135deg, var(--accent-tertiary), #40a02b)',
            icon: <Trophy size={24} />
        },
        info: {
            background: 'linear-gradient(135deg, var(--accent-primary), #74c7ec)',
            icon: null
        },
        warning: {
            background: 'linear-gradient(135deg, var(--accent-quaternary), #df8e1d)',
            icon: null
        },
        error: {
            background: 'linear-gradient(135deg, var(--accent-secondary), #d20f39)',
            icon: null
        }
    };

    const style = typeStyles[type] || typeStyles.success;

    return (
        <div
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 3000,
                maxWidth: '400px',
                width: '90%',
                animation: 'slideInRight 0.3s ease-out'
            }}
        >
            <div
                className="glass"
                style={{
                    background: style.background,
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-lg)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    color: 'white'
                }}
            >
                {style.icon && (
                    <div style={{ flexShrink: 0 }}>
                        {style.icon}
                    </div>
                )}
                <div style={{ flex: 1, fontWeight: '500', lineHeight: 1.5 }}>
                    {message}
                </div>
                <button
                    onClick={onClose}
                    style={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '28px',
                        height: '28px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'white',
                        flexShrink: 0,
                        transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
}
