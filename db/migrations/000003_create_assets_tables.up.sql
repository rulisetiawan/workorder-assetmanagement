-- 1. Master Assets (Fixed Asset & Pre-Asset Registry)
CREATE TABLE master_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_asset_id UUID REFERENCES master_assets(id) ON DELETE SET NULL, -- Self-referential Parent-Child Asset Hierarchy
    asset_tag VARCHAR(100) NOT NULL UNIQUE,                                -- QR Code & Barcode Tag
    name VARCHAR(150) NOT NULL,
    serial_number VARCHAR(100),
    model_number VARCHAR(100),
    category_id UUID NOT NULL REFERENCES master_asset_categories(id),
    location_id UUID REFERENCES master_locations(id) ON DELETE SET NULL,
    cost_center_id UUID REFERENCES master_cost_centers(id) ON DELETE SET NULL,
    vendor_id UUID REFERENCES master_vendors(id) ON DELETE SET NULL,
    
    -- Operational Lifecycle & Stage
    asset_stage VARCHAR(30) NOT NULL DEFAULT 'PRE_ASSET' CHECK (asset_stage IN ('PRE_ASSET', 'FIXED_ASSET', 'DISPOSED')),
    status VARCHAR(30) NOT NULL DEFAULT 'OPERATIONAL' CHECK (status IN ('OPERATIONAL', 'UNDER_MAINTENANCE', 'STANDBY', 'IMPAIRED', 'DISPOSED')),
    is_component BOOLEAN NOT NULL DEFAULT FALSE,                           -- True if sub-item/component
    
    -- Financial & Accounting Fields (PSAK 16 / IFRS)
    acquisition_date TIMESTAMPTZ,
    acquisition_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,                 -- Historical Cost
    residual_value NUMERIC(15, 2) NOT NULL DEFAULT 0.00,                   -- Salvage Value
    useful_life_months INT NOT NULL DEFAULT 60,
    depreciation_method VARCHAR(50) NOT NULL DEFAULT 'STRAIGHT_LINE' CHECK (depreciation_method IN ('STRAIGHT_LINE', 'DECLINING_BALANCE', 'UNITS_OF_PRODUCTION')),
    accumulated_depreciation NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    current_book_value NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    
    -- Calibration & Warranty
    warranty_expiry_date DATE,
    last_calibration_date DATE,
    next_calibration_date DATE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Asset Depreciations Journal (Monthly Depreciation Ledger)
CREATE TABLE asset_depreciations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID NOT NULL REFERENCES master_assets(id) ON DELETE CASCADE,
    period_date DATE NOT NULL,                                              -- e.g. 2026-07-01
    depreciation_amount NUMERIC(15, 2) NOT NULL,
    accumulated_depreciation NUMERIC(15, 2) NOT NULL,
    remaining_book_value NUMERIC(15, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Asset Location Transfer History Logs
CREATE TABLE asset_location_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID NOT NULL REFERENCES master_assets(id) ON DELETE CASCADE,
    from_location_id UUID REFERENCES master_locations(id),
    to_location_id UUID NOT NULL REFERENCES master_locations(id),
    transferred_by_user_id UUID NOT NULL REFERENCES master_users(id),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for Fast Searching & Performance
CREATE INDEX idx_assets_tag_search ON master_assets USING gin (asset_tag gin_trgm_ops, name gin_trgm_ops, serial_number gin_trgm_ops);
CREATE INDEX idx_assets_stage_status ON master_assets(asset_stage, status);
CREATE INDEX idx_assets_parent ON master_assets(parent_asset_id);
CREATE INDEX idx_assets_location ON master_assets(location_id);
CREATE INDEX idx_depreciations_asset_period ON asset_depreciations(asset_id, period_date DESC);
