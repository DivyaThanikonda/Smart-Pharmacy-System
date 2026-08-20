CREATE TABLE IF NOT EXISTS medicines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  generic_name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  batch_no VARCHAR(80) UNIQUE NOT NULL,
  expiry_date DATE NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 10,
  location VARCHAR(120) NOT NULL,
  supplier VARCHAR(160) NOT NULL,
  storage_requirement VARCHAR(160) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS traceability_events (
  id SERIAL PRIMARY KEY,
  medicine_id INTEGER NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  event_type VARCHAR(40) NOT NULL,
  actor VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO medicines
(name,generic_name,category,batch_no,expiry_date,quantity,reorder_level,location,supplier,storage_requirement,status)
VALUES
('Amoxicillin 500mg','Amoxicillin','Antibiotic','AMX-2026-001','2026-11-30',42,15,'Pharmacy-A','MediSupply Pvt Ltd','Room temperature','AVAILABLE'),
('Insulin Glargine','Insulin Glargine','Diabetes','INS-2026-014','2026-09-15',8,12,'Cold Room-1','BioMed Distributors','2-8°C refrigerated','LOW_STOCK'),
('Paracetamol 650mg','Paracetamol','Analgesic','PCM-2027-003','2027-04-10',120,25,'Pharmacy-B','HealthLine Pharma','Room temperature','AVAILABLE'),
('Ceftriaxone 1g','Ceftriaxone','Antibiotic','CEF-2026-007','2026-08-28',18,20,'Pharmacy-A','MediSupply Pvt Ltd','Room temperature','EXPIRING_SOON')
ON CONFLICT (batch_no) DO NOTHING;

INSERT INTO traceability_events (medicine_id,event_type,actor,location,notes)
SELECT id,'PROCURED','System Seed','Distribution Center','Initial procurement recorded'
FROM medicines
WHERE batch_no IN ('AMX-2026-001','INS-2026-014','PCM-2027-003','CEF-2026-007')
AND NOT EXISTS (SELECT 1 FROM traceability_events te WHERE te.medicine_id=medicines.id);
