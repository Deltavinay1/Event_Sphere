-- +goose Up
CREATE TABLE IF NOT EXISTS bookings (
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    booking_time TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT NOW()
);
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
DROP TABLE IF EXISTS bookings;
-- +goose StatementBegin
-- +goose StatementEnd
