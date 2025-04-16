package main

import (
	"database/sql"
	"fmt"
	"net/http"
	"strconv"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/go-chi/chi/v5"
)

type fileKey string

const fileCtxKey fileKey = "banner_pic"

func getFileUrlFromCtx(r *http.Request) string {
	url, _ := r.Context().Value(fileCtxKey).(string)

	return url
}

// type createEventPayload struct {
// 	Title                    string  `json:"title"`
// 	Description              string  `json:"description"`
// 	Location                 string  `json:"location"`
// 	EventTime                string  `json:"event_time"`
// 	DurationInMinutes        int64   `json:"duration_in_minutes"`
// 	Capacity                 int     `json:"capacity"`
// 	Category                 string  `json:"category"`
// 	BookingPrice             float64 `json:"booking_price"`
// 	BannerPic                string  `json:"banner_pic"`
// 	Organisation             string  `json:"organisation"`
// 	CreatorID                int64   `json:"creator_id"`
// 	ContactPersonName        string  `json:"contact_person_name"`
// 	ContactPersonPhoneNumber string  `json:"contact_person_phone_number"`
// }

func (app *application) createEventHandler(w http.ResponseWriter, r *http.Request) {

	ctx := r.Context()

	fileUrl := getFileUrlFromCtx(r)
	client := getClientFromCtx(r)

	durationInMinutes, err := strconv.ParseInt(r.FormValue("duration_in_minutes"), 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid duration_in_minutes: %w", err))
		return
	}

	capacity, err := strconv.ParseInt(r.FormValue("duration_in_minutes"), 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid capacity: %w", err))
		return
	}

	bookingPrice, err := strconv.ParseFloat(r.FormValue("booking_price"), 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid booking price: %w", err))
		return
	}

	event := &store.Event{
		Title:                    r.FormValue("title"),
		Description:              r.FormValue("description"),
		Location:                 r.FormValue("location"),
		EventTime:                r.FormValue("event_time"),
		DurationInMinutes:        durationInMinutes,
		Capacity:                 int(capacity),
		Category:                 r.FormValue("category"),
		BookingPrice:             bookingPrice,
		BannerPic:                fileUrl,
		Organisation:             r.FormValue("organisation"),
		CreatorID:                client.ID,
		ContactPersonName:        r.FormValue("contact_person_name"),
		ContactPersonPhoneNumber: r.FormValue("contact_person_phone_number"),
	}

	if err := app.store.Events.Create(ctx, event); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error creating event: %w", err))
		return
	}

	type envelope struct {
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
	}

	if err := app.jsonResponse(w, http.StatusCreated, &envelope{
		ID:                       event.ID,
		Title:                    event.Title,
		Description:              event.Description,
		Location:                 event.Location,
		EventTime:                event.EventTime,
		DurationInMinutes:        event.DurationInMinutes,
		Capacity:                 event.Capacity,
		Category:                 event.Category,
		BookingPrice:             event.BookingPrice,
		BannerPic:                event.BannerPic,
		Organisation:             event.Organisation,
		CreatorID:                event.CreatorID,
		ContactPersonName:        event.ContactPersonName,
		ContactPersonPhoneNumber: event.ContactPersonPhoneNumber,
		Status:                   event.Status,
	}); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}
}

func (app *application) getEventsHandler(w http.ResponseWriter, r *http.Request) {
	eventID := chi.URLParam(r, "id")
	ctx := r.Context()

	if eventID != "" {
		eventIDAsInt64, err := strconv.ParseInt(eventID, 10, 64)

		if err != nil {
			app.badRequestResponse(w, r, fmt.Errorf("invalid event id: %w", err))
			return
		}

		event, err := app.store.Events.GetByID(ctx, eventIDAsInt64)

		if err != nil {
			app.notFoundResponse(w, r, fmt.Errorf("event not found: %w", err))
			return
		}

		type envelope struct {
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
			ContactPersonName        string  `json:"contact_person_name"`
			ContactPersonPhoneNumber string  `json:"contact_person_phone_number"`
			Status                   string  `json:"status"`
		}

		if err := app.jsonResponse(w, http.StatusOK, &envelope{
			ID:                       event.ID,
			Title:                    event.Title,
			Description:              event.Description,
			Location:                 event.Location,
			EventTime:                event.EventTime,
			DurationInMinutes:        event.DurationInMinutes,
			Capacity:                 event.Capacity,
			Category:                 event.Category,
			BookingPrice:             event.BookingPrice,
			BannerPic:                event.BannerPic,
			Organisation:             event.Organisation,
			ContactPersonName:        event.ContactPersonName,
			ContactPersonPhoneNumber: event.ContactPersonPhoneNumber,
			Status:                   event.Status,
		}); err != nil {
			app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
			return
		}

		return
	}

	client := getClientFromCtx(r)

	events, err := app.store.Events.GetByCreatorID(ctx, client.ID)

	switch {
	case err == sql.ErrNoRows:
		app.notFoundResponse(w, r, fmt.Errorf("events not found: %w", err))
	case err != nil:
		app.internalServerError(w, r, fmt.Errorf("error getting events: %w", err))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, events); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}
}

func (app *application) getPublishedEventsHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	events, err := app.store.Events.GetPublished(ctx)

	switch {
	case err == sql.ErrNoRows:
		app.notFoundResponse(w, r, fmt.Errorf("events not found: %w", err))
		return
	case err != nil:
		app.internalServerError(w, r, fmt.Errorf("error getting events: %w", err))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, events); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}
}

func (app *application) publishEventHandler(w http.ResponseWriter, r *http.Request) {
	eventID := chi.URLParam(r, "id")

	ctx := r.Context()

	eventIDAsInt64, err := strconv.ParseInt(eventID, 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid event id: %w", err))
		return
	}

	event, err := app.store.Events.GetByID(ctx, eventIDAsInt64)

	if err != nil {
		app.notFoundResponse(w, r, fmt.Errorf("event not found: %w", err))
		return
	}

	if event.Status == store.EventStatusPublished {
		app.badRequestResponse(w, r, fmt.Errorf("event already published"))
		return
	}

	event.Status = store.EventStatusPublished

	if err := app.store.Events.Update(ctx, event); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error updating event: %w", err))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, "event published successfully"); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}

}

func (app *application) rejectEventHandler(w http.ResponseWriter, r *http.Request) {
	eventID := chi.URLParam(r, "id")

	ctx := r.Context()

	eventIDAsInt64, err := strconv.ParseInt(eventID, 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("invalid event id: %w", err))
		return
	}

	event, err := app.store.Events.GetByID(ctx, eventIDAsInt64)

	if err != nil {
		app.notFoundResponse(w, r, fmt.Errorf("event not found: %w", err))
		return
	}

	if event.Status == store.EventStatusCancelled {
		app.badRequestResponse(w, r, fmt.Errorf("event already cancelled"))
		return
	}

	event.Status = store.EventStatusCancelled

	if err := app.store.Events.Update(ctx, event); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error updating event: %w", err))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, "event cancelled successfully"); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}

}

func (app *application) getAllByClientIDHandler(w http.ResponseWriter, r *http.Request) {
	clientID := chi.URLParam(r, "client-id")

	ctx := r.Context()

	clientIDAsInt64, err := strconv.ParseInt(clientID, 10, 64)

	if err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("error converitng client id to int64: %w", err))
		return
	}

	events, err := app.store.Events.GetByCreatorID(ctx, clientIDAsInt64)

	if err != nil {
		if err == store.ErrNotFound {
			app.notFoundResponse(w, r, fmt.Errorf("events not found: %w", err))
			return
		}

		app.internalServerError(w, r, fmt.Errorf("error getting events: %w", err))
	}

	if len(events) == 0 {
		app.notFoundResponse(w, r, fmt.Errorf("events not found"))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, events); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}
}

func (app *application) getAllEventsHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	events, err := app.store.Events.GetAll(ctx)

	if err != nil {
		if err == store.ErrNotFound {
			app.notFoundResponse(w, r, fmt.Errorf("events not found: %w", err))
			return
		}

		app.internalServerError(w, r, fmt.Errorf("error getting events: %w", err))
	}

	if err := app.jsonResponse(w, http.StatusOK, events); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}
}
