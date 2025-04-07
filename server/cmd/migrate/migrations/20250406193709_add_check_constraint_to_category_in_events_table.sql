-- +goose Up
ALTER TABLE events
ADD CONSTRAINT check_category_in_events
CHECK (category IN ('music', 'sports', 'arts', 'food', 'business', 'tech', 'health', 'lifestyle', 'other'));
-- +goose StatementBegin
-- +goose StatementEnd

-- +goose Down
ALTER TABLE events
DROP CONSTRAINT check_category_in_events;
-- +goose StatementBegin
-- +goose StatementEnd
