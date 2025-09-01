import React, { Component } from 'react';

class CurrencyCalculator extends Component {
    constructor(props) {
        super(props);
        this.state = {
            amount: '',
            selectedCurrency: 'EUR',
            operation: 'sell', // 'buy' or 'sell'
            result: 0
        };
    }

    componentDidMount() {
        if (this.props.rates && this.props.rates.length > 0) {
            this.setState({ selectedCurrency: this.props.rates[0].code }, this.calculateResult);
        }
    }

    componentDidUpdate(prevProps) {
        if (prevProps.rates !== this.props.rates && this.props.rates.length > 0) {
            this.calculateResult();
        }
    }

    handleAmountChange = (event) => {
        this.setState({ amount: event.target.value }, this.calculateResult);
    }

    handleCurrencyChange = (event) => {
        this.setState({ selectedCurrency: event.target.value }, this.calculateResult);
    }

    handleOperationChange = (operation) => {
        this.setState({ operation }, this.calculateResult);
    }

    calculateResult = () => {
        const { amount, selectedCurrency, operation } = this.state;
        const { rates } = this.props;

        if (!amount || !rates || rates.length === 0) {
            this.setState({ result: 0 });
            return;
        }

        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            this.setState({ result: 0 });
            return;
        }

        const currency = rates.find(r => r.code === selectedCurrency);
        if (!currency) {
            this.setState({ result: 0 });
            return;
        }

        let rate;
        if (operation === 'buy') {
            rate = currency.buyRate;
            if (!rate) {
                this.setState({ result: 0 });
                return;
            }
        } else {
            rate = currency.sellRate;
        }

        const result = numAmount * rate;
        this.setState({ result: result.toFixed(2) });
    }

    getMargin = () => {
        const { selectedCurrency } = this.state;
        const { rates } = this.props;

        const currency = rates?.find(r => r.code === selectedCurrency);
        if (!currency) return 0;

        const isPremium = ['EUR', 'USD'].includes(selectedCurrency);
        if (this.state.operation === 'buy') {
            return isPremium ? '0.15 PLN' : 'Brak skupu';
        } else {
            return isPremium ? '0.11 PLN' : '0.20 PLN';
        }
    }

    render() {
        const { rates } = this.props;
        const { amount, selectedCurrency, operation, result } = this.state;

        if (!rates || rates.length === 0) {
            return (
                <div className="card">
                    <div className="card-body">
                        <h5 className="card-title">Kalkulator walut</h5>
                        <p className="text-muted">Ładowanie kursów...</p>
                    </div>
                </div>
            );
        }

        const selectedRate = rates.find(r => r.code === selectedCurrency);
        const canBuy = selectedRate?.buyRate !== null;

        return (
            <div className="calculator-card app-card">
                <div className="card-header">
                    <h5 className="mb-0">
                        <i className="fas fa-calculator me-2"></i>
                        Kalkulator walut
                    </h5>
                </div>
                <div className="card-body">
                    
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label">Kwota</label>
                            <div className="input-group">
                                <input
                                    type="number"
                                    className="form-control"
                                    value={amount}
                                    onChange={this.handleAmountChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                />
                                <span className="input-group-text">{selectedCurrency}</span>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Waluta</label>
                            <select
                                className="form-select"
                                value={selectedCurrency}
                                onChange={this.handleCurrencyChange}
                            >
                                {rates.map(rate => (
                                    <option key={rate.code} value={rate.code}>
                                        {rate.code} - {rate.currency}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12">
                            <label className="form-label">Operacja</label>
                            <div className="btn-group w-100" role="group">
                                <input
                                    type="radio"
                                    className="btn-check"
                                    name="operation"
                                    id="buy"
                                    checked={operation === 'buy'}
                                    onChange={() => this.handleOperationChange('buy')}
                                    disabled={!canBuy}
                                />
                                <label className={`btn ${operation === 'buy' ? 'btn-success' : 'btn-outline-success'} ${!canBuy ? 'text-muted' : ''}`} htmlFor="buy">
                                    <i className="fas fa-arrow-down me-1"></i>
                                    Skup {canBuy ? '' : '(niedostępny)'}
                                </label>

                                <input
                                    type="radio"
                                    className="btn-check"
                                    name="operation"
                                    id="sell"
                                    checked={operation === 'sell'}
                                    onChange={() => this.handleOperationChange('sell')}
                                />
                                <label className={`btn ${operation === 'sell' ? 'btn-warning' : 'btn-outline-warning'}`} htmlFor="sell">
                                    <i className="fas fa-arrow-up me-1"></i>
                                    Sprzedaż
                                </label>
                            </div>
                        </div>

                        {amount && (
                            <div className="col-12">
                                <div className="calculator-result">
                                    <div className="result-amount">{result} PLN</div>
                                    <div className="result-details">
                                        <div><strong>{amount} {selectedCurrency}</strong></div>
                                        <div>Kurs: {selectedRate?.[operation === 'buy' ? 'buyRate' : 'sellRate'] || 0} PLN</div>
                                        <div>Marża: {this.getMargin()}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }
}

export default CurrencyCalculator;