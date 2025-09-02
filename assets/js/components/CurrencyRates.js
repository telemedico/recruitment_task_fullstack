import React, { useEffect, useState } from "react";

export default function CurrencyRates() {
  const [rates, setRates] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState("EUR");

  // Pobranie aktualnych kursów
  useEffect(() => {
    fetch("http://localhost:8000/api/rates")
      .then(res => res.json())
      .then(data => setRates(data))
      .catch(err => console.error("Error fetching rates:", err));
  }, []);

  // Pobranie historii dla wybranej waluty
  useEffect(() => {
    if (!selectedCurrency) return;

    fetch(`http://localhost:8000/api/rates-history/${selectedCurrency}`)
      .then(res => res.json())
      .then(data => setHistory(data))
      .catch(err => console.error(`Error fetching history for ${selectedCurrency}:`, err));
  }, [selectedCurrency]);

  return (
    <div className="container mt-4">
      <h1>Kursy walut</h1>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Waluta</th>
            <th>Kupno</th>
            <th>Sprzedaż</th>
            <th>Średni</th>
          </tr>
        </thead>
        <tbody>
          {rates.map(r => (
            <tr key={r.code}>
              <td>{r.code}</td>
              <td>{r.buy ?? '-'}</td>
              <td>{r.sell}</td>
              <td>{r.mid}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Historia kursu {selectedCurrency} (14 dni)</h2>
      <select
        value={selectedCurrency}
        onChange={e => setSelectedCurrency(e.target.value)}
        className="form-select mb-3"
      >
        {rates.map(r => (
          <option key={r.code} value={r.code}>
            {r.code}
          </option>
        ))}
      </select>

      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Data</th>
            <th>Średni kurs</th>
          </tr>
        </thead>
        <tbody>
          {history.length > 0 ? (
            history.map(h => (
              <tr key={h.date}>
                <td>{h.date}</td>
                <td>{h.mid}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="2">Brak danych dla wybranej waluty</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
