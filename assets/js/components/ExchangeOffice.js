import React, { Component } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input, Label } from './ui/Input';
import { Badge } from './ui/Badge';
import { Skeleton } from './ui/Skeleton';
import { Alert, AlertDescription } from './ui/Alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/Tabs';
import { SUPPORTED_CURRENCIES } from '../config/currencies';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from 'recharts';

class ExchangeOffice extends Component {
    constructor() {
        super();
        this.state = {
            currentRates: [],
            historicalRates: [],
            selectedCurrency: 'EUR',
            selectedDate: new Date().toISOString().split('T')[0],
            loading: {
                current: true,
                historical: false
            },
            error: null
        };

        this.currencies = SUPPORTED_CURRENCIES.map(currency => ({
            value: currency.code,
            label: currency.label
        }));
    }

    getBaseUrl() {
        return window.location.origin;
    }

    componentDidMount() {
        this.loadCurrentRates();
        this.loadHistoricalRates();
    }

    loadCurrentRates = async () => {
        this.setState({ loading: { ...this.state.loading, current: true }, error: null });
        
        try {
            const response = await axios.get(`${this.getBaseUrl()}/api/exchange-rates/current`);
            
            if (response.data.success) {
                const ratesArray = Object.entries(response.data.data).map(([currency, data]) => ({
                    currency,
                    ...data
                }));
                
                this.setState({ 
                    currentRates: ratesArray,
                    loading: { ...this.state.loading, current: false }
                });
            } else {
                throw new Error(response.data.error || 'Failed to load current rates');
            }
        } catch (error) {
            console.error('Error loading current rates:', error);
            this.setState({ 
                error: 'Nie udało się załadować bieżących kursów walut',
                loading: { ...this.state.loading, current: false }
            });
        }
    };

    loadHistoricalRates = async (currency = null, endDate = null) => {
        const targetCurrency = currency || this.state.selectedCurrency;
        const targetEndDate = endDate || this.state.selectedDate;
        
        this.setState({ loading: { ...this.state.loading, historical: true }, error: null });
        
        try {
            const params = targetEndDate ? `?endDate=${targetEndDate}` : '';
            const response = await axios.get(
                `${this.getBaseUrl()}/api/exchange-rates/historical/${targetCurrency}${params}`
            );
            
            if (response.data.success) {
                this.setState({ 
                    historicalRates: response.data.data.rates,
                    loading: { ...this.state.loading, historical: false }
                });
            } else {
                throw new Error(response.data.error || 'Failed to load historical rates');
            }
        } catch (error) {
            console.error('Error loading historical rates:', error);
            this.setState({ 
                error: 'Nie udało się załadować historii kursów',
                loading: { ...this.state.loading, historical: false }
            });
        }
    };

    handleCurrencyChange = (currency) => {
        console.log('🔄 Currency change:', this.state.selectedCurrency, '->', currency);
        
        const today = new Date().toISOString().split('T')[0];
        
        this.setState({ 
            selectedCurrency: currency, 
            selectedDate: today 
        }, () => {
            this.loadHistoricalRates(currency, today);
        });
    };

    handleDateChange = (event) => {
        const endDate = event.target.value;
        this.setState({ selectedDate: endDate }, () => {
            this.loadHistoricalRates(null, endDate);
        });
    };

    formatRate = (rate) => {
        return rate ? rate.toFixed(4) : 'N/A';
    };

    getTrendIcon = (current, previous) => {
        if (current > previous) return <i className="fas fa-arrow-up text-green-500"></i>;
        if (current < previous) return <i className="fas fa-arrow-down text-red-500"></i>;
        return <i className="fas fa-minus text-gray-500"></i>;
    };

    getChangeColor = (current, previous) => {
        if (current > previous) return "text-green-600";
        if (current < previous) return "text-red-600";
        return "text-gray-600";
    };

    getYAxisDomain = (data) => {
        if (!data || data.length === 0) return ['auto', 'auto'];
        
        const values = data.map(item => item.nbp_rate).filter(val => val != null);
        if (values.length === 0) return ['auto', 'auto'];
        
        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min;
        const padding = Math.max(range * 0.1, 0.001);
        
        return [
            Math.max(0, min - padding),
            max + padding
        ];
    };

    render() {
        const { currentRates, historicalRates, selectedCurrency, selectedDate, loading, error } = this.state;

        return (
            <div 
                className="min-h-screen" 
                style={{
                    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
                }}
            >
                <div className="container mx-auto p-6 space-y-8" style={{ maxWidth: '1400px' }}>
                    <div className="flex flex-col space-y-4">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h1 className="text-4xl font-bold" style={{
                                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text'
                                }}>
                                    <i className="fas fa-exchange-alt me-2"></i>
                                    Dashboard Kursów Walut
                                </h1>
                                <p className="text-gray-600 mt-2">Monitoruj kursy walut w czasie rzeczywistym</p>
                            </div>
                            <Button
                                onClick={() => {
                                    this.setState({ loading: { current: true, historical: true } });
                                    this.loadCurrentRates();
                                    this.loadHistoricalRates();
                                }}
                                className="gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                onBlur={(e) => e.target.blur()}
                            >
                                <i className="fas fa-sync-alt"></i>
                                Odśwież
                            </Button>
                        </div>

                        {error && (
                            <Alert variant="destructive">
                                <i className="fas fa-exclamation-triangle"></i>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                        {loading.current
                            ? Array.from({ length: 5 }).map((_, i) => (
                                <Card key={i} className="relative overflow-hidden">
                                    <CardHeader className="pb-3">
                                        <Skeleton className="h-4 w-16" />
                                        <Skeleton className="h-6 w-20" />
                                    </CardHeader>
                                    <CardContent>
                                        <Skeleton className="h-4 w-full mb-2" />
                                        <Skeleton className="h-4 w-3/4" />
                                    </CardContent>
                                </Card>
                            ))
                            : currentRates.map((rate, index) => {
                                const prevRate = index > 0 ? currentRates[index - 1].nbp_rate : rate.nbp_rate;
                                const isSelected = selectedCurrency === rate.currency;

                                return (
                                    <Card
                                        key={rate.currency}
                                        className={`relative overflow-hidden hover:shadow-lg transition-all duration-300 border-0 cursor-pointer ${
                                            isSelected 
                                                ? 'ring-2 ring-blue-500 shadow-lg transform scale-105' 
                                                : ''
                                        }`}
                                        style={{
                                            background: isSelected 
                                                ? 'rgba(59, 130, 246, 0.1)' 
                                                : 'rgba(255, 255, 255, 0.8)',
                                            backdropFilter: 'blur(10px)'
                                        }}
                                        onClick={() => this.handleCurrencyChange(rate.currency)}
                                    >
                                        <div 
                                            className="absolute top-0 right-0 w-20 h-20 rounded-bl-full" 
                                            style={{
                                                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)'
                                            }}
                                        />
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <i className="fas fa-coins text-blue-600"></i>
                                                    <Badge variant="secondary">{rate.currency}</Badge>
                                                    {isSelected && (
                                                        <i className="fas fa-check-circle text-green-500 text-sm"></i>
                                                    )}
                                                </div>
                                                {this.getTrendIcon(rate.nbp_rate, prevRate)}
                                            </div>
                                            <CardTitle className="text-2xl font-bold">{this.formatRate(rate.nbp_rate)} PLN</CardTitle>
                                            {!isSelected && (
                                                <p className="text-xs text-gray-500 mt-1">Kliknij aby zobaczyć wykres</p>
                                            )}
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Kupno:</span>
                                                <span className={rate.supports_buy ? "text-green-600 font-medium" : "text-gray-500"}>
                                                    {rate.supports_buy ? `${this.formatRate(rate.buy_rate)} PLN` : "Brak"}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Sprzedaż:</span>
                                                <span className="text-blue-600 font-medium">{this.formatRate(rate.sell_rate)} PLN</span>
                                            </div>
                                            {loading.historical && isSelected && (
                                                <div className="flex items-center gap-1 text-xs text-blue-600 mt-2">
                                                    <i className="fas fa-spinner fa-spin"></i>
                                                    Ładowanie wykresu...
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-2">
                                        <i className="fas fa-chart-line"></i>
                                        <div>
                                            <CardTitle>Wykres Kursów - {selectedCurrency}</CardTitle>
                                            <CardDescription>Historia kursów z ostatnich 14 dni przed wybraną datą (domyślnie dzisiejszą)</CardDescription>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <Label htmlFor="date-select" className="text-sm font-medium">Data końcowa:</Label>
                                            <Input
                                                id="date-select"
                                                type="date"
                                                value={selectedDate}
                                                onChange={this.handleDateChange}
                                                max={new Date().toISOString().split("T")[0]}
                                                className="w-auto"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-gray-600">Ostatni kurs:</span>
                                            <span className="font-medium">
                                                {historicalRates.length > 0
                                                    ? this.formatRate(historicalRates[historicalRates.length - 1]?.nbp_rate)
                                                    : "N/A"}{" "}
                                                PLN
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-gray-600">Zmiana (14d):</span>
                                            <span
                                                className={
                                                    historicalRates.length > 1
                                                        ? this.getChangeColor(
                                                            historicalRates[historicalRates.length - 1]?.nbp_rate,
                                                            historicalRates[0]?.nbp_rate,
                                                        )
                                                        : "text-gray-600"
                                                }
                                            >
                                                {historicalRates.length > 1
                                                    ? `${(((historicalRates[historicalRates.length - 1]?.nbp_rate - historicalRates[0]?.nbp_rate) * 100) / historicalRates[0]?.nbp_rate).toFixed(2)}%`
                                                    : "N/A"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {loading.historical ? (
                                    <div className="h-80 flex items-center justify-center">
                                        <div className="text-center space-y-2">
                                            <i className="fas fa-spinner fa-spin fa-2x text-gray-400"></i>
                                            <p className="text-gray-600">Ładowanie danych...</p>
                                        </div>
                                    </div>
                                ) : (
                                    <Tabs defaultValue="line" className="w-full">
                                        <TabsList className="grid w-full grid-cols-3">
                                            <TabsTrigger value="line">Liniowy</TabsTrigger>
                                            <TabsTrigger value="area">Obszarowy</TabsTrigger>
                                            <TabsTrigger value="bar">Słupkowy</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="line" className="mt-4">
                                            <ResponsiveContainer width="100%" height={300}>
                                                <LineChart data={historicalRates}>
                                                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fontSize: 12 }}
                                                        tickFormatter={(value) =>
                                                            new Date(value).toLocaleDateString("pl-PL", { month: "short", day: "numeric" })
                                                        }
                                                    />
                                                    <YAxis 
                                                        tick={{ fontSize: 12 }} 
                                                        domain={this.getYAxisDomain(historicalRates)}
                                                        tickFormatter={(value) => this.formatRate(value)}
                                                    />
                                                    <Tooltip
                                                        labelFormatter={(value) => new Date(value).toLocaleDateString("pl-PL")}
                                                        formatter={(value) => [`${this.formatRate(value)} PLN`, "Kurs NBP"]}
                                                    />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="nbp_rate"
                                                        stroke="#3b82f6"
                                                        strokeWidth={2}
                                                        dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                                                        activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </TabsContent>

                                        <TabsContent value="area" className="mt-4">
                                            <ResponsiveContainer width="100%" height={300}>
                                                <AreaChart data={historicalRates}>
                                                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fontSize: 12 }}
                                                        tickFormatter={(value) =>
                                                            new Date(value).toLocaleDateString("pl-PL", { month: "short", day: "numeric" })
                                                        }
                                                    />
                                                    <YAxis 
                                                        tick={{ fontSize: 12 }} 
                                                        domain={this.getYAxisDomain(historicalRates)}
                                                        tickFormatter={(value) => this.formatRate(value)}
                                                    />
                                                    <Tooltip
                                                        labelFormatter={(value) => new Date(value).toLocaleDateString("pl-PL")}
                                                        formatter={(value) => [`${this.formatRate(value)} PLN`, "Kurs NBP"]}
                                                    />
                                                    <defs>
                                                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                                                        </linearGradient>
                                                    </defs>
                                                    <Area
                                                        type="monotone"
                                                        dataKey="nbp_rate"
                                                        stroke="#3b82f6"
                                                        fill="url(#colorGradient)"
                                                        strokeWidth={2}
                                                    />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </TabsContent>

                                        <TabsContent value="bar" className="mt-4">
                                            <ResponsiveContainer width="100%" height={300}>
                                                <BarChart data={historicalRates.slice(-14)}>
                                                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fontSize: 12 }}
                                                        tickFormatter={(value) =>
                                                            new Date(value).toLocaleDateString("pl-PL", { month: "short", day: "numeric" })
                                                        }
                                                    />
                                                    <YAxis 
                                                        tick={{ fontSize: 12 }} 
                                                        domain={this.getYAxisDomain(historicalRates.slice(-14))}
                                                        tickFormatter={(value) => this.formatRate(value)}
                                                    />
                                                    <Tooltip
                                                        labelFormatter={(value) => new Date(value).toLocaleDateString("pl-PL")}
                                                        formatter={(value) => [`${this.formatRate(value)} PLN`, "Kurs NBP"]}
                                                    />
                                                    <Bar dataKey="nbp_rate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </TabsContent>
                                    </Tabs>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <i className="fas fa-calendar"></i>
                                Historia Kursów - {selectedCurrency}
                            </CardTitle>
                            <CardDescription>Szczegółowe dane historyczne (14 dni roboczych)</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loading.historical ? (
                                <div className="space-y-3">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <div key={i} className="flex items-center space-x-4">
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-24" />
                                            <Skeleton className="h-4 w-24" />
                                            <Skeleton className="h-4 w-24" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left py-3 px-4 font-medium">Data</th>
                                                <th className="text-left py-3 px-4 font-medium">Kurs NBP</th>
                                                <th className="text-left py-3 px-4 font-medium">Kurs Kupna</th>
                                                <th className="text-left py-3 px-4 font-medium">Kurs Sprzedaży</th>
                                                <th className="text-left py-3 px-4 font-medium">Zmiana</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {historicalRates
                                                .slice()
                                                .reverse()
                                                .map((rate, index, reversedArray) => {
                                                    const prevRate = index < reversedArray.length - 1 ? reversedArray[index + 1] : rate;
                                                    const change = rate.nbp_rate - prevRate.nbp_rate;

                                                    return (
                                                        <tr key={`${rate.date}-${index}`} className="border-b hover:bg-gray-50 transition-colors">
                                                            <td className="py-3 px-4 font-medium">{new Date(rate.date).toLocaleDateString("pl-PL")}</td>
                                                            <td className="py-3 px-4">{this.formatRate(rate.nbp_rate)} PLN</td>
                                                            <td className="py-3 px-4">
                                                                {rate.supports_buy ? (
                                                                    <span className="text-green-600 font-medium">{this.formatRate(rate.buy_rate)} PLN</span>
                                                                ) : (
                                                                    <span className="text-gray-500">Brak</span>
                                                                )}
                                                            </td>
                                                            <td className="py-3 px-4">
                                                                <span className="text-blue-600 font-medium">{this.formatRate(rate.sell_rate)} PLN</span>
                                                            </td>
                                                            <td className="py-3 px-4">
                                                                <div className="flex items-center gap-1">
                                                                    {this.getTrendIcon(rate.nbp_rate, prevRate.nbp_rate)}
                                                                    <span className={this.getChangeColor(rate.nbp_rate, prevRate.nbp_rate)}>
                                                                        {change > 0 ? "+" : ""}
                                                                        {this.formatRate(change)}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
}

export default ExchangeOffice;
