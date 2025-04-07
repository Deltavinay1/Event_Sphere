package store

import (
	"context"
	"database/sql"
	"errors"
)

var (
	ErrNotFound = errors.New("resource not found")
)

type Storage struct {
	Admins interface {
		GetByEmail(context.Context, string) (*Admin, error)
		Update(context.Context, *Admin) error
	}
}

func New(db *sql.DB) Storage {
	return Storage{
		Admins: &AdminStore{db},
	}
}
