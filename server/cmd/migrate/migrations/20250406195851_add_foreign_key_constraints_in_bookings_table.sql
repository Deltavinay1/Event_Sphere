-- +goose Up
-- +goose StatementBegin
ALTER TABLE bookings
ADD CONSTRAINT fk_bookings_user_id
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE bookings
ADD CONSTRAINT fk_bookings_event_id
FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE bookings
DROP CONSTRAINT fk_bookings_user_id;

ALTER TABLE bookings
DROP CONSTRAINT fk_bookings_event_id;
-- +goose StatementEnd
