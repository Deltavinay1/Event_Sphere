-- +goose Up
ALTER TABLE events
ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'draft'
CHECK (status IN ('draft', 'published', 'cancelled'));
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
ALTER TABLE events
DROP COLUMN status;
-- +goose StatementBegin
-- +goose StatementEnd
