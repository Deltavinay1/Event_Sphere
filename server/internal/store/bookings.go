package store

import (
	"context"
	"database/sql"
)

type BookingStore struct {
	db *sql.DB
}

type Booking struct {
	UserID      int64  `json:"user_id"`
	EventID     int64  `json:"event_id"`
	BookingTime string `json:"booking_time"`
	Status      string `json:"status"`
	CreatedAt   string `json:"created_at"`
}

var (
	BookingStatusPending   = "pending"
	BookingStatusConfirmed = "confirmed"
	BookingStatusCancelled = "cancelled"
)

func (s *BookingStore) Create(ctx context.Context, booking *Booking) error {
	bookings_table_query := `
		INSERT INTO bookings (user_id, event_id, booking_time, status, created_at)
		VALUES ($1, $2, $3, $4, NOW());
	`

	get_event_query := `
		SELECT id, version FROM events WHERE id = $1;
	`

	update_events_table_query := `
		UPDATE events
		SET number_of_bookings = number_of_bookings + 1, version = version + 1
		WHERE id = $1 AND (number_of_bookings < capacity OR capacity = 0) AND version = $2;
	`

	tx, err := s.db.BeginTx(ctx, nil)

	if err != nil {
		return err
	}

	defer tx.Rollback()

	result, err := tx.ExecContext(
		ctx,
		bookings_table_query,
		booking.UserID,
		booking.EventID,
		booking.BookingTime,
		BookingStatusConfirmed,
	)

	if err != nil {
		return err
	}

	// Check if the booking was created successfully
	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return sql.ErrNoRows
	}

	event := &Event{}

	rows, err := tx.QueryContext(
		ctx,
		get_event_query,
		booking.EventID,
	)

	if err != nil {
		return err
	}

	defer rows.Close()

	if rows.Next() {
		if err := rows.Scan(&event.ID, &event.Version); err != nil {
			return err
		}
	} else {
		return sql.ErrNoRows
	}

	_, err = tx.ExecContext(
		ctx,
		update_events_table_query,
		event.ID,
		event.Version,
	)

	if err != nil {
		return nil
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	return nil
}

func (s *BookingStore) Update(ctx context.Context, booking *Booking) error {
	query := `
		UPDATE bookings
		SET user_id = $1, event_id = $2, booking_time = $3, status = $4
		WHERE user_id = $1 AND event_id = $2;
	`

	result, err := s.db.ExecContext(
		ctx,
		query,
		booking.UserID,
		booking.EventID,
		booking.BookingTime,
		booking.Status,
	)

	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return sql.ErrNoRows
	}

	return nil
}

func (s *BookingStore) GetByEventID(ctx context.Context, eventID int64) ([]*Booking, error) {
	query := `
		SELECT * from bookings
		WHERE event_id = $1 AND status = $2;
	`

	rows, err := s.db.QueryContext(
		ctx,
		query,
		eventID,
		BookingStatusConfirmed,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	bookings := make([]*Booking, 0)

	for rows.Next() {
		booking := &Booking{}

		if err := rows.Scan(
			&booking.UserID,
			&booking.EventID,
			&booking.BookingTime,
			&booking.Status,
			&booking.CreatedAt,
		); err != nil {
			return nil, err
		}

		bookings = append(bookings, booking)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	if len(bookings) == 0 {
		return nil, sql.ErrNoRows
	}

	return bookings, nil
}

func (s *BookingStore) GetByUserID(ctx context.Context, userID int64) ([]*Booking, error) {
	query := `
		SELECT * from bookings
		WHERE user_id = $1 AND status = $2;
	`

	rows, err := s.db.QueryContext(
		ctx,
		query,
		userID,
		BookingStatusConfirmed,
	)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	bookings := make([]*Booking, 0)

	for rows.Next() {
		booking := &Booking{}

		if err := rows.Scan(
			&booking.UserID,
			&booking.EventID,
			&booking.BookingTime,
			&booking.Status,
			&booking.CreatedAt,
		); err != nil {
			return nil, err
		}

		bookings = append(bookings, booking)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	if len(bookings) == 0 {
		return nil, sql.ErrNoRows
	}

	return bookings, nil
}

func (s *BookingStore) GetByUserAndEventID(ctx context.Context, userID int64, eventID int64) (*Booking, error) {
	query := `
		SELECT * FROM bookings
		WHERE user_id = $1 AND event_id = $2 AND status = $3;
	`
	booking := &Booking{}

	err := s.db.QueryRowContext(
		ctx,
		query,
		userID,
		eventID,
		BookingStatusConfirmed,
	).Scan(
		&booking.UserID,
		&booking.EventID,
		&booking.BookingTime,
		&booking.Status,
		&booking.CreatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, ErrNotFound
		}
		return nil, err
	}

	return booking, nil
}

func (s *BookingStore) Delete(ctx context.Context, booking *Booking) error {
	bookings_table_query := `
		DELETE FROM bookings
		WHERE user_id = $1 AND event_id = $2;
	`

	get_event_query := `
		SELECT id, version FROM events WHERE id = $1;
	`

	events_table_query := `
		UPDATE events
		SET number_of_bookings = number_of_bookings - 1, version = version + 1
		WHERE id = $1 AND version = $2;
	`

	tx, err := s.db.BeginTx(ctx, nil)

	if err != nil {
		return err
	}

	defer tx.Rollback()

	result, err := tx.ExecContext(
		ctx,
		bookings_table_query,
		booking.UserID,
		booking.EventID,
	)

	if err != nil {
		return err
	}

	// Check if the booking was deleted successfully
	rowsAffected, err := result.RowsAffected()

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return sql.ErrNoRows
	}

	event := &Event{}

	rows, err := tx.QueryContext(
		ctx,
		get_event_query,
		booking.EventID,
	)

	if err != nil {
		return err
	}

	defer rows.Close()

	if rows.Next() {
		if err := rows.Scan(&event.ID, &event.Version); err != nil {
			return err
		}
	} else {
		return sql.ErrNoRows
	}

	_, err = tx.ExecContext(
		ctx,
		events_table_query,
		event.ID,
		event.Version,
	)

	if err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}

	return nil
}
