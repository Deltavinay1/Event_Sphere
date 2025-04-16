package main

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/go-chi/chi/v5"
)

func (app *application) createBookingHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	eventID := chi.URLParam(r, "id")

	eventIDAsInt64, err := strconv.ParseInt(eventID, 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid event ID: %w", err))
		return
	}

	// Check if the event exists
	event, err := app.store.Events.GetByID(ctx, eventIDAsInt64)

	if err != nil {
		if err == store.ErrNotFound {
			app.badRequestResponse(w, r, fmt.Errorf("event not found: %w", err))
			return
		}

		app.internalServerError(w, r, err)
		return
	}

	user := getUserFromCtx(r)

	// Check if the user is already booked for the event
	_, err = app.store.Bookings.GetByUserAndEventID(ctx, user.ID, event.ID)

	if err != nil {
		if err == store.ErrNotFound {
			// User is not booked for the event, proceed to create a booking
			booking := &store.Booking{
				UserID:  user.ID,
				EventID: event.ID,
			}

			err = app.store.Bookings.Create(ctx, booking)

			if err != nil {
				app.internalServerError(w, r, err)
				return
			}

			if err := app.jsonResponse(w, http.StatusCreated, booking); err != nil {
				app.internalServerError(w, r, err)
				return
			}

			return
		}
	}

	// user is already booked for the event
	app.badRequestResponse(w, r, fmt.Errorf("user already booked for the event"))
}

func (app *application) getAllBookingsByUserHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	user := getUserFromCtx(r)

	bookings, err := app.store.Bookings.GetByUserID(ctx, user.ID)

	if err != nil {
		if err == store.ErrNotFound {
			app.badRequestResponse(w, r, fmt.Errorf("no bookings found for user: %w", err))
			return
		}
		app.internalServerError(w, r, err)
		return
	}

	if len(bookings) == 0 {
		app.badRequestResponse(w, r, fmt.Errorf("no bookings found for user"))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, bookings); err != nil {
		app.internalServerError(w, r, err)
		return
	}
}

func (app *application) getAllBookingsByEventHandler(w http.ResponseWriter, r *http.Request) {
	eventID := chi.URLParam(r, "event-id")

	eventIDAsInt64, err := strconv.ParseInt(eventID, 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid event ID: %w", err))
		return
	}

	ctx := r.Context()

	bookings, err := app.store.Bookings.GetByEventID(ctx, eventIDAsInt64)

	if err != nil {
		if err == store.ErrNotFound {
			app.badRequestResponse(w, r, fmt.Errorf("no bookings found for event: %w", err))
			return
		}
	}

	if len(bookings) == 0 {
		app.badRequestResponse(w, r, fmt.Errorf("no bookings found for event"))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, bookings); err != nil {
		app.internalServerError(w, r, err)
		return
	}
}
