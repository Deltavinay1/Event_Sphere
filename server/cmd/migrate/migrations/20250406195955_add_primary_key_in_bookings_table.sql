-- +goose Up
ALTER TABLE bookings
ADD CONSTRAINT pk_bookings PRIMARY KEY (user_id, event_id);
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
ALTER TABLE bookings
DROP CONSTRAINT pk_bookings;
-- +goose StatementBegin
-- +goose StatementEnd
