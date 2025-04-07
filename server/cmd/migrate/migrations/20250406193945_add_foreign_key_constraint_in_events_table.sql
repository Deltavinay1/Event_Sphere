-- +goose Up
ALTER TABLE events
ADD CONSTRAINT fk_events_creator_id
FOREIGN KEY (creator_id) REFERENCES clients(id);
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
ALTER TABLE events
DROP CONSTRAINT fk_events_creator_id;
-- +goose StatementBegin
-- +goose StatementEnd
