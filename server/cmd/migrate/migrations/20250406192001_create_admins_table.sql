-- +goose Up
-- +goose StatementBegin
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS admins (
    email VARCHAR(100) PRIMARY KEY,
    password TEXT NOT NULL,
    refresh_token TEXT,
    created_at TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);
-- +goose StatementEnd

-- +goose Down
DROP TABLE IF EXISTS admins;
-- +goose StatementBegin
-- +goose StatementEnd
