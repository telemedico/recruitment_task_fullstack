import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

const SUPPORTED = ["EUR","USD","CZK","IDR","BRL"];

function HistoryChart({ data, title, yLabel }) {
  const wrapRef = useRef(null);
  const [w, setW] = useState(720);
  const h = 260;
  const pad = 36;

  useEffect(() => {
    function measure() {
      if (wrapRef.current) setW(Math.max(360, wrapRef.current.clientWidth));
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener("orientationchange", measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect?.();
      window.removeEventListener("orientationchange", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (!data || data.length === 0) return <div ref={wrapRef} />;

  const mids = data.map(p => Number(p.mid));
  const minY = Math.min(...mids);
  const maxY = Math.max(...mids);
  const rangeY = (maxY - minY) || 1;
  const stepX = (w - 2*pad) / Math.max(1, data.length - 1);

  const path = data.map((p, i) => {
    const x = pad + i * stepX;
    const y = h - pad - ((p.mid - minY) * (h - 2*pad)) / rangeY;
    return (i === 0 ? "M" : "L") + " " + x + " " + y;
  }).join(" ");

  const firstDate = data[0]?.date;
  const midDate = data[Math.floor(data.length/2)]?.date;
  const lastDate = data[data.length-1]?.date;

  return (
    <div ref={wrapRef}>
      <svg width={w} height={h} aria-label={title} role="img" className="chart">
        <title>{title}</title>
        <desc>Oś X: daty. Oś Y: kurs średni w PLN.</desc>
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
        <line x1={pad} y1={h-pad} x2={w-pad} y2={h-pad} stroke="currentColor" strokeWidth="1" />
        <line x1={pad} y1={pad} x2={pad} y2={h-pad} stroke="currentColor" strokeWidth="1" />
        <text x={w/2} y={h-6} textAnchor="middle" className="axis-label">Data</text>
        <text x={16} y={h/2} transform={`rotate(-90, 16, ${h/2})`} textAnchor="middle" className="axis-label">{yLabel}</text>
        <text x={pad} y={h-pad+14} className="axis-label">{firstDate}</text>
        <text x={w/2} y={h-pad+14} textAnchor="middle" className="axis-label">{midDate}</text>
        <text x={w-pad} y={h-pad+14} textAnchor="end" className="axis-label">{lastDate}</text>
        <text x={w/2} y={16} textAnchor="middle" className="title">{title}</text>
      </svg>
    </div>
  );
}

export default function Dashboard() {
  const today = new Date().toISOString().slice(0,10);
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState([]);
  const [code, setCode] = useState("EUR");
  const [hist, setHist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setLoading(true);
    setErrorMsg("");
    axios.get("/api/rates?date=" + date)
      .then(r => setRows(r.data || []))
      .catch(() => { setRows([]); setErrorMsg("Nie udało się pobrać kursów."); })
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => {
    axios.get("/api/history/" + code + "?date=" + date + "&days=14")
      .then(r => setHist(r.data || []))
      .catch(() => setHist([]));
  }, [code, date]);

  function clampToToday(dStr) {
    return dStr > today ? today : dStr;
  }

  function changeDay(delta) {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    const v = d.toISOString().slice(0,10);
    setDate(clampToToday(v));
  }

  function downloadCsv() {
    const header = ["Waluta","Średni (NBP)","Kupno","Sprzedaż","Data NBP"].join(";");
    const lines = rows.map(r => [
      r.code,
      r.mid,
      r.buy == null ? "" : r.buy,
      r.sell,
      r.effectiveDate
    ].join(";"));
    const bom = "\uFEFF";
    const blob = new Blob([bom + header + "\r\n" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kursy_" + date + ".csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const forwardDisabled = date >= today;

  return (
    <div className="container py-4">
      <h2 className="print-title mb-3">Kursy kantoru z dnia {date}</h2>
      <div className="d-flex align-items-center justify-content-between mb-3 no-print">
        <div className="d-flex">
          <button className="btn btn-outline-secondary mr-2" onClick={() => changeDay(-1)}>←</button>
          <input
            className="form-control date-input"
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(clampToToday(e.target.value))}
          />
          <button className="btn btn-outline-secondary ml-2" onClick={() => changeDay(1)} disabled={forwardDisabled}>→</button>
          <button className="btn btn-outline-primary ml-3" onClick={() => setDate(today)} disabled={forwardDisabled}>Dziś</button>
          <button className="btn btn-outline-success ml-2" onClick={downloadCsv}>CSV</button>
          <button className="btn btn-outline-dark ml-2" onClick={() => window.print()}>Drukuj</button>
        </div>
      </div>

      {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}
      {loading ? (
        <div className="text-center p-5"><span className="fa fa-spin fa-spinner fa-2x"></span></div>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm table-bordered print-table">
            <thead>
              <tr>
                <th>Waluta</th>
                <th>Średni (NBP)</th>
                <th>Kupno</th>
                <th>Sprzedaż</th>
                <th>Data NBP</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.code}>
                  <td className="font-weight-bold">{r.code}</td>
                  <td>{Number(r.mid).toFixed(4)}</td>
                  <td>{r.buy == null ? "—" : Number(r.buy).toFixed(4)}</td>
                  <td>{Number(r.sell).toFixed(4)}</td>
                  <td>{r.effectiveDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="d-flex align-items-center mt-4 mb-2">
        <span className="mr-2">Wykres 14 dni:</span>
        <select className="form-control select-currency" value={code} onChange={e => setCode(e.target.value)}>
          {SUPPORTED.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="border rounded p-2 print-chart">
        <HistoryChart
          data={hist}
          title={`Kurs średni (PLN) – ${code}, 14 dni do ${date}`}
          yLabel="Kurs średni (PLN)"
        />
      </div>
    </div>
  );
}