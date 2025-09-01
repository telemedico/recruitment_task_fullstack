import React from 'react';

const DateShortcuts = ({ onDateSelect, selectedDate, disabled = false }) => {
    const getDateShortcuts = () => {
        const today = new Date();
        const shortcuts = [
            {
                label: 'Dziś',
                date: new Date(),
                key: 'today'
            },
            {
                label: 'Wczoraj',
                date: new Date(today.getTime() - 24 * 60 * 60 * 1000),
                key: 'yesterday'
            },
            {
                label: 'Przedwczoraj',
                date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
                key: '2days'
            },
            {
                label: 'Tydzień temu',
                date: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
                key: 'week'
            },
            {
                label: '2 tygodnie temu',
                date: new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000),
                key: '2weeks'
            }
        ];

        return shortcuts;
    };

    const formatDateForComparison = (date) => {
        return date.toISOString().slice(0, 10);
    };

    const shortcuts = getDateShortcuts();

    return (
        <div className="mb-3">
            <label className="form-label fw-bold">
                <i className="fas fa-calendar-alt me-2"></i>
                Szybki wybór daty:
            </label>
            <div className="date-shortcuts">
                {shortcuts.map(shortcut => {
                    const isSelected = formatDateForComparison(shortcut.date) === selectedDate;
                    return (
                        <button
                            key={shortcut.key}
                            type="button"
                            className={`date-shortcut ${isSelected ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                            onClick={() => !disabled && onDateSelect(shortcut.date.toISOString().slice(0, 10))}
                            disabled={disabled}
                        >
                            <span className="shortcut-label">{shortcut.label}</span>
                            <span className="shortcut-date">
                                {shortcut.date.toLocaleDateString('pl-PL')}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default DateShortcuts;