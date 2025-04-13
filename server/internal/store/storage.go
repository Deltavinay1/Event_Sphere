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

	Events interface {
		Create(context.Context, *Event) error
		GetByID(context.Context, int64) (*Event, error)
		Update(context.Context, *Event) error
		Delete(context.Context, int64) error
		GetByCreatorID(context.Context, int64) ([]*Event, error)
	}
}

func New(db *sql.DB) Storage {
	return Storage{
		Admins: &AdminStore{db},
		Events: &EventStore{db},
	}
}
