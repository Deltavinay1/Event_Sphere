-- +goose Up
CREATE TABLE IF NOT EXISTS clients (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(50) NOT NULL,
    phone_number VARCHAR(15),
    profile_pic TEXT,
    organisation VARCHAR(50),
    upi_id VARCHAR(20) NOT NULL,
    refresh_token TEXT,
    created_at TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
DROP TABLE IF EXISTS clients;
-- +goose StatementBegin
-- +goose StatementEnd
