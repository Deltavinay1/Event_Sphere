-- +goose Up
ALTER TABLE events
ADD COLUMN number_of_bookings INT NOT NULL DEFAULT 0 CHECK (number_of_bookings <= capacity OR capacity = 0);
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
ALTER TABLE events
DROP COLUMN number_of_bookings;
-- +goose StatementBegin
-- +goose StatementEnd
