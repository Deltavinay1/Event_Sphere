-- +goose Up
CREATE TABLE IF NOT EXISTS events (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    event_time TIMESTAMP(0) WITH TIME ZONE NOT NULL,
    duration_in_minutes INT NOT NULL,
    capacity INT,
    category VARCHAR(15) NOT NULL,
    booking_price DECIMAL(10, 2) DEFAULT 0.00,
    banner_pic TEXT,
    organisation VARCHAR(100),
    creator_id BIGINT NOT NULL,
    contact_person_name VARCHAR(50),
    contact_person_phone_number VARCHAR(15),
    created_at TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
DROP TABLE IF EXISTS events;
-- +goose StatementBegin
-- +goose StatementEnd
