package store

import (
	"context"
	"database/sql"
)

type ClientStore struct {
	db *sql.DB
}

type Client struct {
	ID           int64  `json:"id"`
	Email        string `json:"email"`
	FullName     string `json:"full_name"`
	PhoneNumber  string `json:"phone_number"`
	ProfilePic   string `json:"profile_pic"`
	Organisation string `json:"organisation"`
	UPIID        string `json:"upi_id"`
	RefreshToken string `json:"refresh_token"`
	CreatedAt    string `json:"created_at"`
	Version      int64  `json:"version"`
}

func (s *ClientStore) Create(ctx context.Context, client *Client) error {
	query := `
		INSERT INTO clients (email, full_name, phone_number, profile_pic, organisation, upi_id, refresh_token)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, created_at, version;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		client.Email,
		client.FullName,
		client.PhoneNumber,
		client.ProfilePic,
		client.Organisation,
		client.UPIID,
		client.RefreshToken,
	).Scan(
		&client.ID,
		&client.CreatedAt,
		&client.Version,
	)

	if err != nil {
		return err
	}

	return nil
}

func (s *ClientStore) Update(ctx context.Context, client *Client) error {
	query := `
		UPDATE clients
		SET email = $1, full_name = $2, phone_number = $3, profile_pic = $4, organisation = $5, upi_id = $6, refresh_token = $7, version = version + 1
		WHERE id = $8
		RETURNING id, created_at, version;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		client.Email,
		client.FullName,
		client.PhoneNumber,
		client.ProfilePic,
		client.Organisation,
		client.UPIID,
		client.RefreshToken,
		client.ID,
	).Scan(
		&client.ID,
		&client.CreatedAt,
		&client.Version,
	)

	if err != nil {
		return err
	}

	return nil
}

func (s *ClientStore) GetByID(ctx context.Context, id int64) (*Client, error) {
	query := `
		SELECT id, email, full_name, phone_number, profile_pic, organisation, upi_id, refresh_token, created_at, version
		FROM clients
		WHERE id = $1;
	`

	client := &Client{}

	err := s.db.QueryRowContext(ctx, query, id).Scan(
		&client.ID,
		&client.Email,
		&client.FullName,
		&client.PhoneNumber,
		&client.ProfilePic,
		&client.Organisation,
		&client.UPIID,
		&client.RefreshToken,
		&client.CreatedAt,
		&client.Version,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, ErrNotFound
		}

		return nil, err
	}

	return client, nil
}

func (s *ClientStore) GetByEmail(ctx context.Context, email string) (*Client, error) {
	query := `
		SELECT id, email, full_name, phone_number, profile_pic, organisation, upi_id, refresh_token, created_at, version
		FROM clients
		WHERE email = $1;
	`

	client := &Client{}

	err := s.db.QueryRowContext(ctx, query, email).Scan(
		&client.ID,
		&client.Email,
		&client.FullName,
		&client.PhoneNumber,
		&client.ProfilePic,
		&client.Organisation,
		&client.UPIID,
		&client.RefreshToken,
		&client.CreatedAt,
		&client.Version,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, ErrNotFound
		}

		return nil, err
	}

	return client, nil
}

func (s *ClientStore) Delete(ctx context.Context, id int64) error {
	query := `
		DELETE FROM clients
		WHERE id = $1;
	`

	_, err := s.db.ExecContext(ctx, query, id)

	switch {
	case err == sql.ErrNoRows:
		return nil
	case err != nil:
		return err
	}

	return nil
}
