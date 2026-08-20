import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function App() {
  const [medicines, setMedicines] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [trace, setTrace] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [m, a] = await Promise.all([
      fetch(`${API}/medicines`).then(r => r.json()),
      fetch(`${API}/analytics`).then(r => r.json())
    ]);
    setMedicines(m); setAnalytics(a); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const showTrace = async (id) => {
    setSelected(id);
    setTrace(await fetch(`${API}/medicines/${id}/traceability`).then(r => r.json()));
  };

  const adjust = async (medicine) => {
    const value = prompt(`New quantity for ${medicine.name}:`, medicine.quantity);
    if (value === null || Number.isNaN(Number(value)) || Number(value) < 0) return;
    await fetch(`${API}/medicines/${medicine.id}/quantity`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: Number(value) })
    });
    await load();
    await showTrace(medicine.id);
  };

  const status = (m) => m.computed_status || m.status;

  return (
    <div className="app">
      <header>
        <div>
          <p className="eyebrow">HEALTHCARE SUPPLY CHAIN</p>
          <h1>Smart Pharmacy Inventory</h1>
          <p className="subtitle">Inventory visibility, batch traceability and compliance monitoring.</p>
        </div>
        <div className="health"><span></span> API Connected</div>
      </header>

      <main>
        <section className="cards">
          <div className="card"><span>Total Batches</span><strong>{analytics.total_batches ?? '—'}</strong></div>
          <div className="card"><span>Total Units</span><strong>{analytics.total_units ?? '—'}</strong></div>
          <div className="card alert"><span>Low Stock</span><strong>{analytics.low_stock ?? '—'}</strong></div>
          <div className="card warn"><span>Expiring ≤ 30 Days</span><strong>{analytics.expiring_soon ?? '—'}</strong></div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div><h2>Medicine Inventory</h2><p>Batch-level inventory and expiry monitoring</p></div>
            <button onClick={load}>Refresh</button>
          </div>
          {loading ? <p>Loading inventory...</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Medicine</th><th>Batch</th><th>Expiry</th><th>Qty</th>
                  <th>Location</th><th>Supplier</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {medicines.map(m => (
                    <tr key={m.id}>
                      <td><b>{m.name}</b><small>{m.generic_name} · {m.category}</small></td>
                      <td>{m.batch_no}</td>
                      <td>{new Date(m.expiry_date).toLocaleDateString()}</td>
                      <td>{m.quantity}<small>Reorder at {m.reorder_level}</small></td>
                      <td>{m.location}<small>{m.storage_requirement}</small></td>
                      <td>{m.supplier}</td>
                      <td><span className={`badge ${status(m).toLowerCase()}`}>{status(m).replace('_',' ')}</span></td>
                      <td><div className="actions">
                        <button onClick={() => showTrace(m.id)}>Trace</button>
                        <button onClick={() => adjust(m)}>Adjust</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <section className="panel">
            <div className="panel-head">
              <div><h2>Traceability Timeline</h2><p>Complete audit events for selected batch</p></div>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
            <div className="timeline">
              {trace.map(e => <div className="event" key={e.id}>
                <div className="dot"></div>
                <div><b>{e.event_type}</b><p>{e.notes}</p><small>{e.actor} · {e.location} · {new Date(e.created_at).toLocaleString()}</small></div>
              </div>)}
            </div>
          </section>
        )}
      </main>
      <footer>Smart Pharmacy Inventory & Drug Traceability System · Dockerized Full Stack Demo</footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
