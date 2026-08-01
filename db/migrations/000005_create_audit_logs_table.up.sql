-- Append-Only System Audit Logs Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor_id UUID NOT NULL REFERENCES master_users(id),
    actor_name VARCHAR(100) NOT NULL,
    actor_role VARCHAR(50) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    action VARCHAR(100) NOT NULL,            -- e.g. WORK_ORDER_CREATED, ASSET_DEPRECIATED
    entity_type VARCHAR(50) NOT NULL,         -- e.g. WORK_ORDER, ASSET, INVENTORY, EMPLOYEE, AUTH
    entity_id UUID NOT NULL,
    old_values JSONB,                         -- JSON snapshot before change
    new_values JSONB,                         -- JSON snapshot after change
    status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'FAILED', 'UNAUTHORIZED')),
    metadata JSONB
);

-- Indexing for Fast Audit Searching & Pagination
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
