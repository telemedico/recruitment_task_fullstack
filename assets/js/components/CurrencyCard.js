import React from 'react';

const CurrencyCard = ({ currency, previousRate, onShowHistory }) => {
    const formatRate = (rate) => rate ? rate.toFixed(4) : 'N/A';
    
    return (
        <div className="currency-card">
            <div className="currency-header">
                <div>
                    <h3 className="currency-code">{currency.code}</h3>
                    <p className="currency-name">{currency.currency}</p>
                </div>
                
            </div>
            
            <div className="currency-rates">
                <div className="rate-item nbp-rate">
                    <div className="rate-label">
                        <i className="fas fa-chart-line me-2"></i>
                        Kurs NBP
                    </div>
                    <div className="rate-value secondary">
                        {formatRate(currency.nbpRate)} PLN
                    </div>
                </div>

                {currency.buyRate && (
                    <div className="rate-item buy-rate">
                        <div>
                            <div className="rate-label">
                                <i className="fas fa-arrow-down me-2"></i>
                                Skup
                            </div>
                            <small className="text-muted">Marża: -0.15 PLN</small>
                        </div>
                        <div className="rate-value success">
                            {formatRate(currency.buyRate)} PLN
                        </div>
                    </div>
                )}

                <div className="rate-item sell-rate">
                    <div>
                        <div className="rate-label">
                            <i className="fas fa-arrow-up me-2"></i>
                            Sprzedaż
                        </div>
                        <small className="text-muted">
                            Marża: {['EUR', 'USD'].includes(currency.code) ? '+0.11 PLN' : '+0.20 PLN'}
                        </small>
                    </div>
                    <div className="rate-value danger">
                        {formatRate(currency.sellRate)} PLN
                    </div>
                </div>

                <div className="mt-3 d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                        <i className="fas fa-clock me-1"></i>
                        {currency.effectiveDate}
                    </small>
                    <button
                        className="action-btn btn-outline-soft btn-sm"
                        onClick={() => onShowHistory(currency.code)}
                    >
                        <i className="fas fa-history me-1"></i>
                        Historia
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CurrencyCard;