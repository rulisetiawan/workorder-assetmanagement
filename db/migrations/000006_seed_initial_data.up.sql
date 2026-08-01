-- Seed Initial Master SLA Matrix
INSERT INTO master_sla_matrix (priority, target_response_hours, target_resolution_hours) VALUES
('LOW', 24, 72),
('MEDIUM', 8, 24),
('HIGH', 2, 8),
('EMERGENCY', 1, 2)
ON CONFLICT (priority) DO NOTHING;

-- Seed Initial Asset Categories
INSERT INTO master_asset_categories (code, name, category_type, default_useful_life_months, default_depreciation_method) VALUES
('CAT-MACH', 'Industrial Machinery & Equipment', 'MACHINERY', 120, 'STRAIGHT_LINE'),
('CAT-FAC', 'Facility & Building Infrastructure', 'FACILITY', 240, 'STRAIGHT_LINE'),
('CAT-IT', 'IT Hardware & Enterprise Servers', 'IT_INFRASTRUCTURE', 36, 'DECLINING_BALANCE'),
('CAT-FLT', 'Fleet & Transport Vehicles', 'FLEET_VEHICLE', 60, 'STRAIGHT_LINE'),
('CAT-SAF', 'Safety & Fire Protection Tools', 'SAFETY_HSE', 48, 'STRAIGHT_LINE')
ON CONFLICT (code) DO NOTHING;

-- Seed Initial Part Categories
INSERT INTO master_part_categories (name, description) VALUES
('Electrical & Wiring', 'Electrical components, relays, cables, and fuses'),
('Mechanical & Bearings', 'Bearings, seals, gears, and mechanical components'),
('Hydraulics & Pneumatics', 'Valves, hoses, hydraulic oil, and pumps'),
('Lubricants & Filters', 'Engine oil, industrial grease, and air/oil filters')
ON CONFLICT (name) DO NOTHING;
