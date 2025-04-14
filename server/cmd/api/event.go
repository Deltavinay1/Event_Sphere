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

type createEventPayload struct {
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
}

func (app *application) createEventHandler(w http.ResponseWriter, r *http.Request) {
	var payload createEventPayload

	ctx := r.Context()

	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	fileUrl := getFileUrlFromCtx(r)

	event := &store.Event{
		Title:                    payload.Title,
		Description:              payload.Description,
		Location:                 payload.Location,
		EventTime:                payload.EventTime,
		DurationInMinutes:        payload.DurationInMinutes,
		Capacity:                 payload.Capacity,
		Category:                 payload.Category,
		BookingPrice:             payload.BookingPrice,
		BannerPic:                fileUrl,
		Organisation:             payload.Organisation,
		CreatorID:                1,
		ContactPersonName:        payload.ContactPersonName,
		ContactPersonPhoneNumber: payload.ContactPersonPhoneNumber,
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
