import express from 'express';
import cors from 'cors';
import pg from 'pg';

const { Pool } = pg;
const app = express();
const port = process.env.PORT || 5000;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'smart-pharmacy-api' });
  } catch {
    res.status(503).json({ status: 'error', message: 'Database unavailable' });
  }
});

app.get('/api/medicines', async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT *, 
        CASE
          WHEN quantity <= reorder_level THEN 'LOW_STOCK'
          WHEN expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN 'EXPIRING_SOON'
          ELSE status
        END AS computed_status
      FROM medicines
      ORDER BY expiry_date ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/medicines', async (req, res) => {
  const { name, generic_name, category, batch_no, expiry_date, quantity,
          reorder_level, location, supplier, storage_requirement } = req.body;
  try {
    const { rows } = await pool.query(`
      INSERT INTO medicines
      (name,generic_name,category,batch_no,expiry_date,quantity,reorder_level,location,supplier,storage_requirement)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *
    `, [name,generic_name,category,batch_no,expiry_date,quantity,reorder_level,location,supplier,storage_requirement]);
    await pool.query(`
      INSERT INTO traceability_events (medicine_id,event_type,actor,location,notes)
      VALUES ($1,'PROCURED','Pharmacy Admin',$2,'New medicine batch added')
    `, [rows[0].id, location]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/medicines/:id/quantity', async (req, res) => {
  const { quantity } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE medicines SET quantity=$1 WHERE id=$2 RETURNING *',
      [quantity, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Medicine not found' });
    await pool.query(`
      INSERT INTO traceability_events (medicine_id,event_type,actor,location,notes)
      VALUES ($1,'INVENTORY_ADJUSTED','Pharmacy Admin',$2,$3)
    `, [rows[0].id, rows[0].location, `Quantity changed to ${quantity}`]);
    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/medicines/:id/traceability', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT te.*, m.name, m.batch_no
      FROM traceability_events te
      JOIN medicines m ON m.id = te.medicine_id
      WHERE te.medicine_id=$1
      ORDER BY te.created_at DESC
    `, [req.params.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/analytics', async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*)::int AS total_batches,
        COALESCE(SUM(quantity),0)::int AS total_units,
        COUNT(*) FILTER (WHERE quantity <= reorder_level)::int AS low_stock,
        COUNT(*) FILTER (WHERE expiry_date <= CURRENT_DATE + INTERVAL '30 days')::int AS expiring_soon
      FROM medicines
    `);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => console.log(`Smart Pharmacy API running on port ${port}`));
