import React from 'react';

const QuickActions = ({ onPrint, onExport, onRefresh, loading }) => {
    return (
        <div className="action-buttons">
            <button
                className="action-btn btn-primary-gradient"
                onClick={onRefresh}
                disabled={loading}
                title="Odśwież kursy"
            >
                {loading ? (
                    <div className="loading-spinner"></div>
                ) : (
                    <i className="fas fa-sync-alt"></i>
                )}
                Odśwież kursy
            </button>
            <button
                className="action-btn btn-secondary-gradient"
                onClick={onPrint}
                title="Wydrukuj kursy"
            >
                <i className="fas fa-print"></i>
                Drukuj
            </button>
            <button
                className="action-btn btn-success-gradient"
                onClick={onExport}
                title="Eksportuj do CSV"
            >
                <i className="fas fa-file-csv"></i>
                Eksport CSV
            </button>
        </div>
    );
};

export default QuickActions;