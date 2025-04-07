package main

import (
	"log"
	"net/http"
)

func (app *application) internalServerError(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("internal server error: %s path: %s error: %s", r.Method, r.URL.Path, err)

	writeJSON(w, http.StatusInternalServerError, "the server encountered a problem")
}

func (app *application) badRequestResponse(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("bad request error: %s path: %s error: %s", r.Method, r.URL.Path, err)

	writeJSON(w, http.StatusInternalServerError, err.Error())
}

func (app *application) notFoundResponse(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("not found error: %s path: %s error: %s", r.Method, r.URL.Path, err)

	writeJSON(w, http.StatusInternalServerError, "not found")
}

func (app *application) unauthorizedResponse(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("unauthorized error: %s path: %s error: %s", r.Method, r.URL.Path, err)

	writeJSON(w, http.StatusUnauthorized, "unauthorized")
}

func (app *application) missingRefreshTokenResponse(w http.ResponseWriter, r *http.Request) {
	log.Printf("missing refresh token error: %s path: %s", r.Method, r.URL.Path)

	writeJSON(w, http.StatusUnauthorized, "missing refresh token")
}
