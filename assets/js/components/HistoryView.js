import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchHistory } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const HistoryView = () => {
    const { currency } = useParams();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const data = await fetchHistory(currency);
                setHistory(data);
            } catch (err) {
                setError('Failed to load history.');
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, [currency]);

    if (loading) return <div className="loading">Loading history...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="history-view">
            <div className="header">
                <Link to="/" className="btn-back">← Back to Rates</Link>
                <h1>{currency} History (Last 14 Days)</h1>
            </div>

            <div className="chart-container">
                <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={history}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={['auto', 'auto']} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="sell" stroke="#8884d8" name="Sell Rate" />
                        {history.some(h => h.buy !== null) && (
                            <Line type="monotone" dataKey="buy" stroke="#82ca9d" name="Buy Rate" />
                        )}
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <table className="history-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Mid</th>
                        <th>Buy</th>
                        <th>Sell</th>
                    </tr>
                </thead>
                <tbody>
                    {history.map((rate) => (
                        <tr key={rate.date}>
                            <td>{rate.date}</td>
                            <td>{rate.mid}</td>
                            <td>{rate.buy !== null ? rate.buy : '-'}</td>
                            <td>{rate.sell}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default HistoryView;
