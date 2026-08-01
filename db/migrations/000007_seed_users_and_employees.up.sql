-- Seed Initial Master Users (Default Password for all: password123)
INSERT INTO master_users (id, username, email, password_hash, role, is_active, created_at, updated_at) VALUES
('11111111-1111-1111-1111-111111111111', 'admin', 'admin@enterprise.com', '$2a$10$tE4K1dQTaogevsh8wk0iH.43C.54zO7zbEFRpPYTZArPiaTxt2v/i', 'SUPER_ADMIN', true, NOW(), NOW()),
('22222222-2222-2222-2222-222222222222', 'manager.maint', 'manager.maint@enterprise.com', '$2a$10$tE4K1dQTaogevsh8wk0iH.43C.54zO7zbEFRpPYTZArPiaTxt2v/i', 'MAINTENANCE_MANAGER', true, NOW(), NOW()),
('33333333-3333-3333-3333-333333333333', 'manager.acct', 'manager.acct@enterprise.com', '$2a$10$tE4K1dQTaogevsh8wk0iH.43C.54zO7zbEFRpPYTZArPiaTxt2v/i', 'ACCOUNTING_MANAGER', true, NOW(), NOW()),
('44444444-4444-4444-4444-444444444444', 'rudi.technician', 'rudi@enterprise.com', '$2a$10$tE4K1dQTaogevsh8wk0iH.43C.54zO7zbEFRpPYTZArPiaTxt2v/i', 'TECHNICIAN', true, NOW(), NOW()),
('55555555-5555-5555-5555-555555555555', 'budi.requester', 'budi@enterprise.com', '$2a$10$tE4K1dQTaogevsh8wk0iH.43C.54zO7zbEFRpPYTZArPiaTxt2v/i', 'REQUESTER', true, NOW(), NOW())
ON CONFLICT (username) DO NOTHING;

-- Seed Initial Master Employees
INSERT INTO master_employees (id, user_id, employee_code, full_name, role, skill_category, hourly_rate, email, status, created_at, updated_at) VALUES
('a1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'EMP-001', 'Super Administrator', 'SUPER_ADMIN', 'SYSTEM_ADMIN', 100.00, 'admin@enterprise.com', 'ACTIVE', NOW(), NOW()),
('a2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'EMP-002', 'Hendra Wijaya', 'MAINTENANCE_MANAGER', 'MANAGEMENT', 75.00, 'manager.maint@enterprise.com', 'ACTIVE', NOW(), NOW()),
('a3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'EMP-003', 'Siti Rahmawati', 'ACCOUNTING_MANAGER', 'FINANCE', 75.00, 'manager.acct@enterprise.com', 'ACTIVE', NOW(), NOW()),
('a4444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444', 'EMP-004', 'Rudi Hermawan', 'TECHNICIAN', 'ELECTRICAL_MECHANICAL', 45.00, 'rudi@enterprise.com', 'ACTIVE', NOW(), NOW()),
('a5555555-5555-5555-5555-555555555555', '55555555-5555-5555-5555-555555555555', 'EMP-005', 'Budi Santoso', 'REQUESTER', 'PRODUCTION_OPERATOR', 30.00, 'budi@enterprise.com', 'ACTIVE', NOW(), NOW())
ON CONFLICT (employee_code) DO NOTHING;
