-- 1. Main Header Table: work_orders
CREATE TABLE work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(50) NOT NULL UNIQUE,                             -- e.g. WO-2026-07-0042
    title VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Target Asset (Nullable for Non-Asset WOs) & Location
    asset_id UUID REFERENCES master_assets(id) ON DELETE SET NULL,
    parent_inspection_id UUID REFERENCES work_orders(id) ON DELETE SET NULL, -- Link for Auto-generated Corrective WOs
    location_id UUID REFERENCES master_locations(id),
    cost_center_id UUID REFERENCES master_cost_centers(id),
    requester_user_id UUID NOT NULL REFERENCES master_users(id),
    assigned_technician_id UUID REFERENCES master_employees(id) ON DELETE SET NULL,
    
    -- Financial & SLA Classification
    cost_type VARCHAR(20) NOT NULL DEFAULT 'OPEX' CHECK (cost_type IN ('OPEX', 'CAPEX')),
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY')),
    status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED' CHECK (status IN (
        'REQUESTED', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'PAUSED', 'REASSIGNED', 'ON_HOLD', 'COMPLETED', 'CLOSED', 'CANCELLED', 'FAILED'
    )),
    
    -- SLA Timestamps
    target_response_date TIMESTAMPTZ,
    target_resolution_date TIMESTAMPTZ,
    is_sla_breached BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Execution Timestamps
    scheduled_start TIMESTAMPTZ,
    actual_start TIMESTAMPTZ,
    actual_end TIMESTAMPTZ,
    active_duration_seconds INT NOT NULL DEFAULT 0,                        -- Cumulative active labor seconds
    
    -- Financial Costs Accumulation
    labor_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    parts_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,                       -- labor_cost + parts_cost
    
    -- Media Attachments
    photo_before_url TEXT,
    photo_after_url TEXT,
    cancellation_reason TEXT,
    failure_analysis_report TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Spare Parts Usage Detail: work_order_parts (1:N)
CREATE TABLE work_order_parts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    part_id UUID NOT NULL REFERENCES master_parts(id),
    quantity_used INT NOT NULL CHECK (quantity_used > 0),
    unit_price NUMERIC(12, 2) NOT NULL,
    total_price NUMERIC(12, 2) NOT NULL,                                   -- quantity_used * unit_price
    issued_by_user_id UUID REFERENCES master_users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Task Steps & Inspection Parameters Detail: work_order_checklists (1:N)
CREATE TABLE work_order_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    step_number INT NOT NULL,
    step_name VARCHAR(255) NOT NULL,
    check_type VARCHAR(50) NOT NULL DEFAULT 'PASS_FAIL' CHECK (check_type IN ('PASS_FAIL', 'NUMERIC_RANGE', 'CONDITION_SCORE')),
    
    -- Pass/Fail Reading
    is_passed BOOLEAN,
    
    -- Numeric Reading & Threshold Range
    numeric_value NUMERIC(12, 4),
    unit_of_measure VARCHAR(30),                                            -- 'Bar', '°C', 'Volt'
    min_threshold NUMERIC(12, 4),
    max_threshold NUMERIC(12, 4),
    is_out_of_spec BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Condition Rating
    condition_score INT CHECK (condition_score BETWEEN 1 AND 4),
    
    inspector_notes TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Digital Signatures & Approvals: work_order_signatures (1:N)
CREATE TABLE work_order_signatures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    signer_user_id UUID NOT NULL REFERENCES master_users(id),
    signer_role VARCHAR(50) NOT NULL,                                       -- 'MANAGER', 'REQUESTER', 'TECHNICIAN'
    signature_data TEXT NOT NULL,                                           -- SVG / Base64 Data URI
    signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Status Audit Trail Log: work_order_status_history (1:N)
CREATE TABLE work_order_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_order_id UUID NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    changed_by_user_id UUID NOT NULL REFERENCES master_users(id),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigram & Performance Indexes
CREATE INDEX idx_workorders_search ON work_orders USING gin (ticket_number gin_trgm_ops, title gin_trgm_ops);
CREATE INDEX idx_workorders_status_priority ON work_orders(status, priority);
CREATE INDEX idx_workorders_asset ON work_orders(asset_id);
CREATE INDEX idx_workorders_technician ON work_orders(assigned_technician_id);
CREATE INDEX idx_woparts_wo ON work_order_parts(work_order_id);
CREATE INDEX idx_wochecklists_wo ON work_order_checklists(work_order_id);
CREATE INDEX idx_wohistory_wo ON work_order_status_history(work_order_id, created_at DESC);
