import React, { useEffect, useState } from "react";

export default function CurrencyHistory() {
  const [history, setHistory] = useState({});
  const [date, setDate] = useState(""); // data do wyboru

  useEffect(() => {
    let url = "/api/rates/history";
    if (date) url += `?date=${date}`;

    fetch(url)
      .then(res => res.json())
      .then(data => setHistory(data))
      .catch(err => console.error(err));
  }, [date]);

  return (
    <div>
      <h1>Historia kursów walut (ostatnie 14 dni)</h1>
      <label>
        Wybierz datę:
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      </label>
      {Object.keys(history).map(day => (
        <div key={day}>
          <h3>{day}</h3>
          <table>
            <thead>
              <tr>
                <th>Waluta</th>
                <th>Kupno</th>
                <th>Sprzedaż</th>
                <th>Średni</th>
              </tr>
            </thead>
            <tbody>
              {history[day].map(r => (
                <tr key={r.code}>
                  <td>{r.code}</td>
                  <td>{r.buy ?? "-"}</td>
                  <td>{r.sell}</td>
                  <td>{r.mid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
