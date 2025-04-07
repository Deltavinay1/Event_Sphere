-- +goose Up
ALTER TABLE bookings
ADD CONSTRAINT bookings_status_check CHECK (status IN ('pending', 'confirmed', 'canceled'));
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
ALTER TABLE bookings
DROP CONSTRAINT bookings_status_check;
-- +goose StatementBegin
-- +goose StatementEnd
