package store

import (
	"context"
	"database/sql"
)

type UserStore struct {
	db *sql.DB
}

type User struct {
	ID           int64  `json:"id"`
	Email        string `json:"email"`
	FullName     string `json:"full_name"`
	ProfilePic   string `json:"profile_pic"`
	RefreshToken string `json:"refresh_token"`
	CreatedAt    string `json:"created_at"`
	Version      int64  `json:"version"`
}

func (s *UserStore) Create(ctx context.Context, User *User) error {
	query := `
		INSERT INTO users (email, full_name, profile_pic, refresh_token)
		VALUES ($1, $2, $3, $4)
		RETURNING id, created_at, version;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		User.Email,
		User.FullName,
		User.ProfilePic,
		User.RefreshToken,
	).Scan(
		&User.ID,
		&User.CreatedAt,
		&User.Version,
	)

	if err != nil {
		return err
	}

	return nil
}

func (s *UserStore) Update(ctx context.Context, User *User) error {
	query := `
		UPDATE users
		SET email = $1, full_name = $2, profile_pic = $3, refresh_token = $4, version = version + 1
		WHERE id = $5
		RETURNING id, created_at, version;
	`

	err := s.db.QueryRowContext(
		ctx,
		query,
		User.Email,
		User.FullName,
		User.ProfilePic,
		User.RefreshToken,
		User.ID,
	).Scan(
		&User.ID,
		&User.CreatedAt,
		&User.Version,
	)

	if err != nil {
		return err
	}

	return nil
}

func (s *UserStore) GetByID(ctx context.Context, id int64) (*User, error) {
	query := `
		SELECT id, email, full_name, profile_pic, refresh_token, created_at, version
		FROM users
		WHERE id = $1;
	`

	User := &User{}

	err := s.db.QueryRowContext(ctx, query, id).Scan(
		&User.ID,
		&User.Email,
		&User.FullName,
		&User.ProfilePic,
		&User.RefreshToken,
		&User.CreatedAt,
		&User.Version,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, ErrNotFound
		}

		return nil, err
	}

	return User, nil
}

func (s *UserStore) GetByEmail(ctx context.Context, email string) (*User, error) {
	query := `
		SELECT id, email, full_name, profile_pic, refresh_token, created_at, version
		FROM users
		WHERE email = $1;
	`

	User := &User{}

	err := s.db.QueryRowContext(ctx, query, email).Scan(
		&User.ID,
		&User.Email,
		&User.FullName,
		&User.ProfilePic,
		&User.RefreshToken,
		&User.CreatedAt,
		&User.Version,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, ErrNotFound
		}

		return nil, err
	}

	return User, nil
}

func (s *UserStore) Delete(ctx context.Context, id int64) error {
	query := `
		DELETE FROM users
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

// https://www.google.co.in/maps/place/Indian+Institute+of+Technology+(Indian+School+of+Mines),+Dhanbad
