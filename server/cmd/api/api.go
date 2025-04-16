package main

import (
	"log"
	"net/http"
	"time"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/hash"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"golang.org/x/oauth2"
)

const VERSION = "0.0.1"

type dbConfig struct {
	addr         string
	maxOpenConns int
	maxIdleConns int
	maxIdleTime  string
}

type fileUploadConfig struct {
	urlEndpoint string
	privateKey  string
	publicKey   string
}

type config struct {
	addr       string
	db         dbConfig
	env        string
	oAuth      *oauth2.Config
	fileUpload fileUploadConfig
}

type application struct {
	config       config
	store        store.Storage
	tokenManager *token.Manager
	hashManager  *hash.Manager
}

func (app *application) mount() http.Handler {
	r := chi.NewRouter()

	// Middlewares
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	// Set a timeout value on the request context (ctx), that will signal
	// through ctx.Done() that the request has timed out and further
	// processing should be stopped.
	r.Use(middleware.Timeout(time.Minute))

	r.Use(cors.Handler(cors.Options{
		// AllowedOrigins:   []string{"https://foo.com"}, // Use this to allow specific origin hosts
		AllowedOrigins: []string{"https://*", "http://*"},
		// AllowOriginFunc:  func(r *http.Request, origin string) bool { return true },
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: false,
		MaxAge:           300, // Maximum value not ignored by any of major browsers
	}))

	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/health", app.healthCheckHandler)

		r.Route("/admin", func(r chi.Router) {
			r.Post("/", app.adminLoginHandler)

			r.Group(func(r chi.Router) {
				r.Use(app.adminAuthMiddleware)
				r.Post("/logout", app.adminLogoutHandler)
			})
		})

		r.Route("/client", func(r chi.Router) {
			r.Post("/", app.clientLoginHandler)

			r.Group(func(r chi.Router) {
				r.Use(app.clientAuthMiddleware)
				r.Post("/logout", app.clientLogoutHandler)
			})
		})

		r.Route("/user", func(r chi.Router) {
			r.Post("/", app.userLoginHandler)

			r.Group(func(r chi.Router) {
				r.Use(app.userAuthMiddleware)
				r.Post("/logout", app.userLogoutHandler)
			})
		})

		r.Route("/event", func(r chi.Router) {
			r.Group(func(r chi.Router) {
				r.Use(app.clientAuthMiddleware)
				r.Use(app.fileUploadMiddleware)
				r.Post("/", app.createEventHandler)
			})

			r.Group(func(r chi.Router) {
				r.Use(app.adminAuthMiddleware)
				r.Get("/", app.getAllEventsHandler)
				r.Post("/approve/{id}", app.publishEventHandler)
				r.Post("/reject/{id}", app.rejectEventHandler)
			})

			r.Group(func(r chi.Router) {
				r.Use(app.clientAuthMiddleware)
				r.Get("/{client-id}", app.getAllByClientIDHandler)
			})

			r.Get("/{id}", app.getEventsHandler)
			r.Get("/published", app.getPublishedEventsHandler)
		})

		r.Route("/booking", func(r chi.Router) {
			r.Group(func(r chi.Router) {
				r.Use(app.userAuthMiddleware)
				r.Post("/{id}", app.createBookingHandler)
				r.Get("/", app.getAllBookingsByUserHandler)
			})

			r.Get("/{event-id}", app.getAllBookingsByEventHandler)

		})
	})

	return r
}

func (app *application) run(mux http.Handler) error {
	srv := &http.Server{
		Addr:         app.config.addr,
		Handler:      mux,
		WriteTimeout: 30 * time.Second,
		ReadTimeout:  10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("Starting server on %s", app.config.addr)

	return srv.ListenAndServe()
}
