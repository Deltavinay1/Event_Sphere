package store

import (
	"context"
	"database/sql"
)

type EventStore struct {
	db *sql.DB
}

type Event struct {
	ID                       int64   `json:"id"`
	Title                    string  `json:"title"`
	Description              string  `json:"description"`
	Location                 string  `json:"location"`
	EventTime                string  `json:"event_time"`
	DurationInMinutes        int64   `json:"duration_in_minutes"`
	Capacity                 int     `json:"capacity"`
	Category                 string  `json:"category"`
	BookingPrice             float64 `json:"booking_price"`
	BannerPic                string  `json:"banner_pic"`
	Organisation             string  `json:"organisation"`
	CreatorID                int64   `json:"creator_id"`
	ContactPersonName        string  `json:"contact_person_name"`
	ContactPersonPhoneNumber string  `json:"contact_person_phone_number"`
	Status                   string  `json:"status"`
	NumberOfBookings         int     `json:"number_of_bookings"`
	CreatedAt                string  `json:"created_at"`
	Version                  int64   `json:"version"`
}

var (
	EventStatusPending   = "draft"
	EventStatusPublished = "published"
	EventStatusCancelled = "cancelled"
)

func (s *EventStore) Create(ctx context.Context, event *Event) error {
	query := `
		INSERT INTO events (title, description, location, event_time, duration_in_minutes, capacity, category, booking_price, banner_pic, organisation, creator_id, contact_person_name, contact_person_phone_number)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
		RETURNING id, status, created_at, version, number_of_bookings;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		event.Title,
		event.Description,
		event.Location,
		event.EventTime,
		event.DurationInMinutes,
		event.Capacity,
		event.Category,
		event.BookingPrice,
		event.BannerPic,
		event.Organisation,
		event.CreatorID,
		event.ContactPersonName,
		event.ContactPersonPhoneNumber,
	).Scan(
		&event.ID,
		&event.Status,
		&event.CreatedAt,
		&event.Version,
		&event.NumberOfBookings,
	)

	if err != nil {
		return err
	}

	return nil
}

func (s *EventStore) Update(ctx context.Context, event *Event) error {
	query := `
		UPDATE events
		SET title = $1, description = $2, location = $3, event_time = $4, duration_in_minutes = $5, capacity = $6, category = $7, booking_price = $8, banner_pic = $9, organisation = $10, contact_person_name = $11, contact_person_phone_number = $12, status = $13, number_of_bookings = $14 version = version + 1
		WHERE id = $15 AND version = $16
		RETURNING version;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		event.Title,
		event.Description,
		event.Location,
		event.EventTime,
		event.DurationInMinutes,
		event.Capacity,
		event.Category,
		event.BookingPrice,
		event.BannerPic,
		event.Organisation,
		event.ContactPersonName,
		event.ContactPersonPhoneNumber,
		event.Status,
		event.NumberOfBookings,
		event.ID,
		event.Version,
	).Scan(
		&event.Version,
	)

	if err != nil {
		return err
	}

	return nil
}

func (s *EventStore) GetByID(ctx context.Context, id int64) (*Event, error) {
	query := `
		SELECT id, title, description, location, event_time, duration_in_minutes, capacity, category, booking_price, banner_pic, organisation, creator_id, contact_person_name, contact_person_phone_number, status, created_at, version, number_of_bookings
		FROM events
		WHERE id = $1;
	`

	event := &Event{}

	err := s.db.QueryRowContext(
		ctx,
		query,
		id,
	).Scan(
		&event.ID,
		&event.Title,
		&event.Description,
		&event.Location,
		&event.EventTime,
		&event.DurationInMinutes,
		&event.Capacity,
		&event.Category,
		&event.BookingPrice,
		&event.BannerPic,
		&event.Organisation,
		&event.CreatorID,
		&event.ContactPersonName,
		&event.ContactPersonPhoneNumber,
		&event.Status,
		&event.CreatedAt,
		&event.Version,
		&event.NumberOfBookings,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, ErrNotFound
		}
		return nil, err
	}

	return event, nil
}

func (s *EventStore) GetByCreatorID(ctx context.Context, creatorID int64) ([]*Event, error) {
	query := `
		SELECT * FROM events
		WHERE creator_id = $1;
	`

	rows, err := s.db.QueryContext(
		ctx,
		query,
		creatorID,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	events := []*Event{}

	for rows.Next() {
		event := &Event{}

		err := rows.Scan(
			&event.ID,
			&event.Title,
			&event.Description,
			&event.Location,
			&event.EventTime,
			&event.DurationInMinutes,
			&event.Capacity,
			&event.Category,
			&event.BookingPrice,
			&event.BannerPic,
			&event.Organisation,
			&event.CreatorID,
			&event.ContactPersonName,
			&event.ContactPersonPhoneNumber,
			&event.Status,
			&event.CreatedAt,
			&event.Version,
			&event.NumberOfBookings,
		)

		if err != nil {
			return nil, err
		}

		events = append(events, event)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return events, nil
}

func (s *EventStore) GetPublished(ctx context.Context) ([]*Event, error) {
	query := `
		SELECT * FROM events
		WHERE status = 'published'
		AND event_time > NOW()
		ORDER BY event_time ASC;
	`

	rows, err := s.db.QueryContext(
		ctx,
		query,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	events := []*Event{}

	for rows.Next() {
		event := &Event{}

		err := rows.Scan(
			&event.ID,
			&event.Title,
			&event.Description,
			&event.Location,
			&event.EventTime,
			&event.DurationInMinutes,
			&event.Capacity,
			&event.Category,
			&event.BookingPrice,
			&event.BannerPic,
			&event.Organisation,
			&event.CreatorID,
			&event.ContactPersonName,
			&event.ContactPersonPhoneNumber,
			&event.Status,
			&event.CreatedAt,
			&event.Version,
			&event.NumberOfBookings,
		)

		if err != nil {
			return nil, err
		}

		events = append(events, event)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return events, nil
}

type orderedEnvelope struct {
	Pending   []*Event `json:"pending"`
	Published []*Event `json:"published"`
	Cancelled []*Event `json:"cancelled"`
}

func (s EventStore) GetAll(ctx context.Context) (*orderedEnvelope, error) {
	query := `
		SELECT id, title, description, location, event_time, duration_in_minutes, capacity, category, booking_price, banner_pic, organisation, creator_id, contact_person_name, contact_person_phone_number, status, created_at, version, number_of_bookings FROM events
		ORDER BY created_at DESC;
	`

	rows, err := s.db.QueryContext(
		ctx,
		query,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	events := &orderedEnvelope{}

	for rows.Next() {
		event := &Event{}

		err := rows.Scan(
			&event.ID,
			&event.Title,
			&event.Description,
			&event.Location,
			&event.EventTime,
			&event.DurationInMinutes,
			&event.Capacity,
			&event.Category,
			&event.BookingPrice,
			&event.BannerPic,
			&event.Organisation,
			&event.CreatorID,
			&event.ContactPersonName,
			&event.ContactPersonPhoneNumber,
			&event.Status,
			&event.CreatedAt,
			&event.Version,
			&event.NumberOfBookings,
		)

		if err != nil {
			return nil, err
		}

		switch event.Status {
		case EventStatusPending:
			events.Pending = append(events.Pending, event)
		case EventStatusPublished:
			events.Published = append(events.Published, event)
		case EventStatusCancelled:
			events.Cancelled = append(events.Cancelled, event)
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return events, nil
}

func (s *EventStore) Delete(ctx context.Context, id int64) error {
	query := `
		UPDATE events
		SET status = 'cancelled'
		WHERE id = $1;
	`

	_, err := s.db.ExecContext(
		ctx,
		query,
		id,
	)

	if err != nil {
		return err
	}

	return nil
}
