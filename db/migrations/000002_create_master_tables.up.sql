-- 1. Master Users (Credentials & Core Auth)
CREATE TABLE master_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ACCOUNTING_MANAGER', 'MAINTENANCE_MANAGER', 'TECHNICIAN', 'STOREKEEPER', 'REQUESTER')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Master Cost Centers (Departments / Cost Allocation Units)
CREATE TABLE master_cost_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    manager_user_id UUID REFERENCES master_users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Master Locations (Hierarchy: Site -> Building -> Floor -> Room/Zone)
CREATE TABLE master_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    site_name VARCHAR(100) NOT NULL,
    building_name VARCHAR(100) NOT NULL,
    floor_level VARCHAR(50),
    room_zone VARCHAR(100),
    parent_location_id UUID REFERENCES master_locations(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Master Employees (Linked to User & Cost Center, with Skill Matrix & Hourly Rate)
CREATE TABLE master_employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES master_users(id) ON DELETE CASCADE,
    employee_code VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    department_id UUID REFERENCES master_cost_centers(id) ON DELETE SET NULL,
    role VARCHAR(50) NOT NULL,
    skill_category VARCHAR(100), -- Electrical, Mechanical, HVAC, IT, General
    hourly_rate NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    phone_number VARCHAR(30),
    email VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ON_LEAVE', 'RESIGNED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Master Asset Categories (Useful Life & Default Depreciation Rules)
CREATE TABLE master_asset_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    category_type VARCHAR(50) NOT NULL CHECK (category_type IN ('MACHINERY', 'FACILITY', 'IT_INFRASTRUCTURE', 'FLEET_VEHICLE', 'GENERAL_SERVICE', 'SAFETY_HSE')),
    default_useful_life_months INT NOT NULL DEFAULT 60,
    default_depreciation_method VARCHAR(50) NOT NULL DEFAULT 'STRAIGHT_LINE' CHECK (default_depreciation_method IN ('STRAIGHT_LINE', 'DECLINING_BALANCE', 'UNITS_OF_PRODUCTION')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Master Part Categories
CREATE TABLE master_part_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Master Parts (Inventory Catalog & Stock Thresholds)
CREATE TABLE master_parts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    category_id UUID REFERENCES master_part_categories(id) ON DELETE SET NULL,
    unit VARCHAR(20) NOT NULL DEFAULT 'PCS',
    unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    current_stock INT NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    min_reorder_level INT NOT NULL DEFAULT 5,
    max_stock_level INT NOT NULL DEFAULT 100,
    bin_location VARCHAR(50), -- e.g. Shelf A-12
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Master Vendors
CREATE TABLE master_vendors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(30),
    address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Master SLA Matrix
CREATE TABLE master_sla_matrix (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    priority VARCHAR(30) NOT NULL UNIQUE CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY')),
    target_response_hours INT NOT NULL,
    target_resolution_hours INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Master Task Checklists (Reusable Templates)
CREATE TABLE master_task_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_name VARCHAR(150) NOT NULL,
    category_id UUID REFERENCES master_asset_categories(id) ON DELETE SET NULL,
    checklist_items JSONB NOT NULL, -- Array of steps & check types
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigram Indexes for Fast Searching across Master Tables
CREATE INDEX idx_master_users_search ON master_users USING gin (username gin_trgm_ops, email gin_trgm_ops);
CREATE INDEX idx_master_employees_search ON master_employees USING gin (employee_code gin_trgm_ops, full_name gin_trgm_ops);
CREATE INDEX idx_master_parts_search ON master_parts USING gin (sku gin_trgm_ops, name gin_trgm_ops);
