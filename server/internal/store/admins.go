package store

import (
	"context"
	"database/sql"
	"errors"
)

type AdminStore struct {
	db *sql.DB
}

type Admin struct {
	Email        string `json:"email"`
	Password     string `json:"password"`
	RefreshToken string `json:"auth_token"`
	CreatedAt    string `json:"created_at"`
	Version      int64  `json:"version"`
}

func (s *AdminStore) GetByEmail(ctx context.Context, email string) (*Admin, error) {
	query := `
		SELECT email, password, created_at, version
		FROM admins
		WHERE email = $1;
	`

	admin := &Admin{}

	err := s.db.QueryRowContext(
		ctx,
		query,
		email,
	).Scan(
		&admin.Email,
		&admin.Password,
		&admin.CreatedAt,
		&admin.Version,
	)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		} else {
			return nil, err
		}
	}

	return admin, nil
}

func (s *AdminStore) Update(ctx context.Context, admin *Admin) error {
	query := `
		UPDATE admins
		SET email = $1, password = $2, refresh_token = $3, version = version + 1
		WHERE email = $4 AND version = $5
		RETURNING version;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		admin.Email,
		admin.Password,
		admin.RefreshToken,
		admin.Email,
		admin.Version,
	).Scan(
		&admin.Version,
	)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrNotFound
		} else {
			return err
		}
	}

	return nil
}
