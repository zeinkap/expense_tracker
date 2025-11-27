import { useState } from 'react';
import { DollarSign } from 'lucide-react';

export default function InputDialog({
    isOpen,
    title = 'Enter Value',
    message,
    placeholder = '',
    onConfirm,
    onCancel,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    inputType = 'text'
}) {
    const [value, setValue] = useState('');

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (value.trim()) {
            onConfirm(value);
            setValue('');
        }
    };

    const handleCancel = () => {
        setValue('');
        onCancel();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleConfirm();
        } else if (e.key === 'Escape') {
            handleCancel();
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                animation: 'fadeIn 0.2s ease-out'
            }}
            onClick={handleCancel}
        >
            <div
                className="card animate-fade-in"
                style={{
                    maxWidth: '400px',
                    width: '90%',
                    padding: '2rem',
                    margin: '1rem',
                    boxShadow: 'var(--shadow-lg)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem' }}>{title}</h3>
                    {message && <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{message}</p>}
                </div>

                <div className="input-group" style={{ marginBottom: '1.5rem' }}>
                    <div style={{ position: 'relative' }}>
                        {inputType === 'number' && (
                            <DollarSign
                                size={16}
                                style={{
                                    position: 'absolute',
                                    left: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    opacity: 0.5
                                }}
                            />
                        )}
                        <input
                            type={inputType}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="form-input"
                            placeholder={placeholder}
                            autoFocus
                            step={inputType === 'number' ? '0.01' : undefined}
                            min={inputType === 'number' ? '0' : undefined}
                            style={inputType === 'number' ? { paddingLeft: '35px' } : {}}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="btn btn-secondary"
                        style={{ minWidth: '100px' }}
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        className="btn btn-primary"
                        style={{ minWidth: '100px' }}
                        disabled={!value.trim()}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
