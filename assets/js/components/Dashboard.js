import { useEffect, useState } from 'react';
import { fetchCurrentRates } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [rates, setRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadRates = async () => {
            try {
                const data = await fetchCurrentRates();
                setRates(data);
            } catch (err) {
                setError('Failed to load rates.');
            } finally {
                setLoading(false);
            }
        };

        loadRates();
    }, []);

    if (loading) return <div className="loading">Loading rates...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="dashboard">
            <h1>Kantor Exchange Rates</h1>
            <table className="rates-table">
                <thead>
                    <tr>
                        <th>Currency</th>
                        <th>Code</th>
                        <th>Buy</th>
                        <th>Sell</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {rates.map((rate) => (
                        <tr key={rate.currency}>
                            <td>{rate.name}</td>
                            <td>{rate.currency}</td>
                            <td>{rate.buy !== null ? rate.buy.toFixed(4) : '-'}</td>
                            <td>{rate.sell.toFixed(4)}</td>
                            <td>
                                <Link to={`/history/${rate.currency}`} className="btn-history">
                                    View History
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Dashboard;
