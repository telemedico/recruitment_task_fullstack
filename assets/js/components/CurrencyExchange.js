import React, { Component } from 'react';
import axios from 'axios';
import CurrencyCalculator from './CurrencyCalculator';

import QuickActions from './QuickActions';
import DateShortcuts from './DateShortcuts';
import CurrencyCard from './CurrencyCard';
import PrintTemplateGenerator from '../utils/PrintTemplateGenerator';

class CurrencyExchange extends Component {
    constructor() {
        super();
        this.state = {
            currentRates: [],
            historicalData: null,
            selectedCurrency: '',
            selectedDate: new Date().toISOString().slice(0, 10),
            loading: false,
            error: null,
            previousRates: [],
            lastRefresh: null
        };
    }

    getBaseUrl() {
        return 'http://telemedi-zadanie.localhost';
    }

    componentDidMount() {
        this.loadCurrentRates();
        // Auto-refresh every 5 minutes
        this.refreshInterval = setInterval(() => {
            this.loadCurrentRates(true);
        }, 5 * 60 * 1000);
    }

    componentWillUnmount() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }

    loadCurrentRates = async (isAutoRefresh = false) => {
        this.setState({ loading: !isAutoRefresh, error: null });
        
        try {
            const response = await axios.get(`${this.getBaseUrl()}/api/currencies/current`);
            if (response.data.success) {
                this.setState(prevState => ({ 
                    previousRates: isAutoRefresh ? prevState.currentRates : prevState.previousRates,
                    currentRates: response.data.data,
                    loading: false,
                    lastRefresh: new Date()
                }));
            } else {
                throw new Error(response.data.error || 'Failed to load current rates');
            }
        } catch (error) {
            this.setState({ 
                error: error.message,
                loading: false 
            });
        }
    }

    loadHistoricalRates = async (currency, date) => {
        this.setState({ loading: true, error: null });
        
        try {
            const response = await axios.get(
                `${this.getBaseUrl()}/api/currencies/history?currency=${currency}&date=${date}`
            );
            if (response.data.success) {
                this.setState({ 
                    historicalData: response.data.data,
                    loading: false 
                });
            } else {
                throw new Error(response.data.error || 'Failed to load historical rates');
            }
        } catch (error) {
            this.setState({ 
                error: error.message,
                loading: false 
            });
        }
    }

    handleCurrencySelect = (currency) => {
        this.setState({ selectedCurrency: currency });
        this.loadHistoricalRates(currency, this.state.selectedDate);
    }

    handleDateChange = (event) => {
        const date = event.target.value;
        this.setState({ selectedDate: date });
        if (this.state.selectedCurrency) {
            this.loadHistoricalRates(this.state.selectedCurrency, date);
        }
    }

    formatRate = (rate) => {
        return rate ? rate.toFixed(4) : 'N/A';
    }

    handlePrint = async () => {
        try {
            const printContent = await PrintTemplateGenerator.generateCurrentRatesPrint(this.state.currentRates);
            if (printContent) {
                const printWindow = window.open('', '_blank');
                if (printWindow) {
                    printWindow.document.write(printContent);
                    printWindow.document.close();
                    printWindow.print();
                } else {
                    console.error('Failed to open print window - popup blocked?');
                    alert('Nie można otworzyć okna wydruku. Sprawdź czy popup nie jest zablokowany.');
                }
            } else {
                console.error('Failed to generate print content');
                alert('Nie udało się wygenerować treści do wydruku.');
            }
        } catch (error) {
            console.error('Error generating print content:', error);
            alert('Błąd podczas generowania wydruku: ' + error.message);
        }
    }

    handleExport = () => {
        const csv = this.generateCSV();
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `kursy-walut-${new Date().toISOString().slice(0, 10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }



    generateCSV = () => {
        const { currentRates } = this.state;
        const headers = ['Waluta', 'Kod', 'Kurs NBP', 'Kurs kupna', 'Kurs sprzedaży', 'Data'];
        const rows = currentRates.map(rate => [
            rate.currency,
            rate.code,
            rate.nbpRate,
            rate.buyRate || '',
            rate.sellRate,
            rate.effectiveDate
        ]);
        
        return [headers, ...rows].map(row => 
            row.map(field => `"${field}"`).join(',')
        ).join('\n');
    }

    handleHistoryPrint = async () => {
        const { historicalData, selectedDate } = this.state;
        if (!historicalData) {
            alert('Brak danych historycznych do wydruku.');
            return;
        }
        
        try {
            const printContent = await PrintTemplateGenerator.generateHistoryRatesPrint(historicalData, selectedDate);
            if (printContent) {
                const printWindow = window.open('', '_blank');
                if (printWindow) {
                    printWindow.document.write(printContent);
                    printWindow.document.close();
                    printWindow.print();
                } else {
                    console.error('Failed to open history print window - popup blocked?');
                    alert('Nie można otworzyć okna wydruku. Sprawdź czy popup nie jest zablokowany.');
                }
            } else {
                console.error('Failed to generate history print content');
                alert('Nie udało się wygenerować treści do wydruku historii.');
            }
        } catch (error) {
            console.error('Error generating history print content:', error);
            alert('Błąd podczas generowania wydruku historii: ' + error.message);
        }
    }

    handleHistoryExport = () => {
        const { historicalData, selectedCurrency, selectedDate } = this.state;
        if (!historicalData) return;
        
        const csv = this.generateHistoryCSV();
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `historia-kursow-${selectedCurrency}-${selectedDate}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }



    generateHistoryCSV = () => {
        const { historicalData } = this.state;
        const headers = ['Data', 'Waluta', 'Kod', 'Kurs NBP', 'Kurs kupna', 'Kurs sprzedaży'];
        const rows = historicalData.rates.map(rate => [
            rate.date,
            historicalData.currency,
            historicalData.code,
            rate.nbpRate,
            rate.buyRate || '',
            rate.sellRate
        ]);
        
        return [headers, ...rows].map(row => 
            row.map(field => `"${field}"`).join(',')
        ).join('\n');
    }

    handleDateShortcut = (date) => {
        this.setState({ selectedDate: date });
        if (this.state.selectedCurrency) {
            this.loadHistoricalRates(this.state.selectedCurrency, date);
        }
    }

    getPreviousRate = (currencyCode) => {
        const { previousRates } = this.state;
        return previousRates.find(rate => rate.code === currencyCode)?.nbpRate || null;
    }

    render() {
        const { currentRates, historicalData, selectedCurrency, selectedDate, loading, error, lastRefresh } = this.state;

        return (
            <div className="main-container bg-pattern">
                {/* Header Section */}
                <div className="header-section">
                    <div className="container">
                        <div className="row">
                            <div className="col-12 text-center">
                                <h1>
                                    <i className="fas fa-coins me-3"></i>
                                    Profesjonalny Kantor
                                </h1>
                                <p className="lead">
                                    Aktualne kursy walut i narzędzia dla pracowników kantoru
                                </p>
                                {lastRefresh && (
                                    <div className="glass-effect d-inline-block px-3 py-2 rounded-pill">
                                        <i className="fas fa-clock me-2"></i>
                                        Ostatnia aktualizacja: {lastRefresh.toLocaleTimeString('pl-PL')}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="container">
                    <QuickActions 
                        onPrint={this.handlePrint}
                        onExport={this.handleExport}
                        onRefresh={() => this.loadCurrentRates()}
                        loading={loading}
                    />
                                
                    {error && (
                        <div className="alert alert-danger rounded-3 border-0 shadow-sm" role="alert">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            {error}
                        </div>
                    )}

                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h3 className="section-header mb-0">
                                    <i className="fas fa-chart-line me-2"></i>
                                    Aktualne kursy walut
                                </h3>
                                {loading && (
                                    <div className="loading-spinner"></div>
                                )}
                            </div>
                            
                            {loading && currentRates.length === 0 ? (
                                <div className="text-center py-5">
                                    <div className="loading-spinner mx-auto mb-3"></div>
                                    <p className="text-muted">Ładowanie kursów walut...</p>
                                </div>
                            ) : (
                                <div className="row g-3">
                                    {currentRates.map((rate) => (
                                        <div key={rate.code} className="col-md-6">
                                            <CurrencyCard 
                                                currency={rate}
                                                previousRate={this.getPreviousRate(rate.code)}
                                                onShowHistory={this.handleCurrencySelect}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="col-lg-4">
                            <div className="mb-4">
                                <CurrencyCalculator rates={currentRates} />
                            </div>
                            
                            <div className="app-card">
                                <div className="card-header">
                                    <h5 className="mb-0">
                                        <i className="fas fa-history me-2"></i>
                                        Historia kursów
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {!selectedCurrency && (
                                        <div className="alert alert-warning rounded-3 border-0 mb-3">
                                            <i className="fas fa-info-circle me-2"></i>
                                            <strong>Wybierz walutę</strong> z listy powyżej, aby wyświetlić historię kursów
                                        </div>
                                    )}
                                    
                                    <DateShortcuts 
                                        selectedDate={selectedDate}
                                        onDateSelect={this.handleDateShortcut}
                                        disabled={!selectedCurrency}
                                    />
                                    
                                    <div className="mb-3">
                                        <label htmlFor="dateInput" className="form-label fw-bold">
                                            <i className="fas fa-calendar me-2"></i>
                                            Lub wybierz datę:
                                        </label>
                                        <input
                                            type="date"
                                            id="dateInput"
                                            className="form-control rounded-3"
                                            value={selectedDate}
                                            onChange={this.handleDateChange}
                                            max={new Date().toISOString().slice(0, 10)}
                                            disabled={!selectedCurrency}
                                        />
                                    </div>

                                    {selectedCurrency && (
                                        <div className="alert alert-info rounded-3 border-0">
                                            <i className="fas fa-info-circle me-2"></i>
                                            <strong>Wybrana waluta:</strong> {selectedCurrency}
                                        </div>
                                    )}

                                    {historicalData && (
                                        <div className="history-card">
                                            <div className="p-3 border-bottom">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <div>
                                                        <h6 className="mb-1">{historicalData.currency} ({historicalData.code})</h6>
                                                        <small className="text-muted">
                                                            <i className="fas fa-calendar-alt me-1"></i>
                                                            Ostatnie 14 dni przed {selectedDate}
                                                        </small>
                                                    </div>
                                                    <div className="btn-group btn-group-sm">
                                                        <button
                                                            className="btn btn-outline-primary"
                                                            onClick={this.handleHistoryPrint}
                                                            title="Wydrukuj historię kursów"
                                                        >
                                                            <i className="fas fa-print"></i>
                                                        </button>
                                                        <button
                                                            className="btn btn-outline-success"
                                                            onClick={this.handleHistoryExport}
                                                            title="Eksportuj historię do CSV"
                                                        >
                                                            <i className="fas fa-file-csv"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="table-responsive" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                                <table className="history-table table table-sm mb-0">
                                                    <thead>
                                                        <tr>
                                                            <th>Data</th>
                                                            <th>NBP</th>
                                                            <th>Kupno</th>
                                                            <th>Sprzedaż</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {historicalData.rates.reverse().map((rate, index) => (
                                                            <tr key={index}>
                                                                <td>
                                                                    <small className="fw-bold">
                                                                        {new Date(rate.date).toLocaleDateString('pl-PL', { 
                                                                            month: 'short', 
                                                                            day: 'numeric' 
                                                                        })}
                                                                    </small>
                                                                </td>
                                                                <td className="text-secondary">{this.formatRate(rate.nbpRate)}</td>
                                                                <td className="text-success">
                                                                    {rate.buyRate ? this.formatRate(rate.buyRate) : '-'}
                                                                </td>
                                                                <td className="text-danger">
                                                                    {this.formatRate(rate.sellRate)}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default CurrencyExchange;