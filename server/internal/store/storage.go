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

	Clients interface {
		Create(context.Context, *Client) error
		GetByID(context.Context, int64) (*Client, error)
		GetByEmail(context.Context, string) (*Client, error)
		Update(context.Context, *Client) error
		Delete(context.Context, int64) error
	}

	Users interface {
		Create(context.Context, *User) error
		GetByID(context.Context, int64) (*User, error)
		GetByEmail(context.Context, string) (*User, error)
		Update(context.Context, *User) error
		Delete(context.Context, int64) error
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
		Admins:  &AdminStore{db},
		Clients: &ClientStore{db},
		Events:  &EventStore{db},
		Users:   &UserStore{db},
	}
}
