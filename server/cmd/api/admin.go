package main

import (
	"errors"
	"fmt"
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
)

type adminKey string

const adminCtxKey adminKey = "admin"

func getAdminFromCtx(r *http.Request) *store.Admin {
	admin, _ := r.Context().Value(adminCtxKey).(*store.Admin)

	return admin
}

type LoginAdminPayload struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

/*
 * @api {post} /v1/admin/login Login as Admin
 * @apiName LoginAdmin
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Login as Admin
 * @apiPermission none
 * @apiParam {String} email Admin's email
 * @apiParam {String} password Admin's password
 */

func (app *application) adminLoginHandler(w http.ResponseWriter, r *http.Request) {
	var payload LoginAdminPayload

	ctx := r.Context()

	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("error reading json: %w", err))
		return
	}

	type envelope struct {
		Email        string `json:"email"`
		CreatedAt    string `json:"created_at"`
		AccessToken  string `json:"access_token"`
		RefreshToken string `json:"refresh_token"`
		Version      int64  `json:"version"`
	}

	existingAdmin, err := app.store.Admins.GetByEmail(ctx, payload.Email)

	if err != nil {

		if errors.Is(err, store.ErrNotFound) {
			app.notFoundResponse(w, r, fmt.Errorf("error getting admin with email id: %s not found", payload.Email))
			return
		}

		app.internalServerError(w, r, fmt.Errorf("error getting admin by email: %w", err))
		return

	}

	if existingAdmin == nil {
		app.notFoundResponse(w, r, fmt.Errorf("admin with email id: %s not found", payload.Email))
		return
	}

	if err := app.hashManager.ComparePassword(existingAdmin.Password, payload.Password); err != nil {
		app.badRequestResponse(w, r, fmt.Errorf("error comparing password: %w", err))
		return
	}

	accessToken, err := app.tokenManager.GenerateToken(token.ACCESS, existingAdmin.Email)

	if err != nil {
		app.internalServerError(w, r, fmt.Errorf("error generating access token: %w", err))
		return
	}

	refreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, existingAdmin.Email)

	if err != nil {
		app.internalServerError(w, r, fmt.Errorf("error generating refresh token: %w", err))
		return
	}

	existingAdmin.RefreshToken = refreshToken

	if err := app.store.Admins.Update(ctx, existingAdmin); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error updating refresh token for admin: %w", err))
		return
	}

	if err := setCookie(w, "access_token", accessToken, token.ACCESS); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error setting access token cookie: %w", err))
		return
	}

	if err := setCookie(w, "refresh_token", refreshToken, token.REFRESH); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error setting refresh token cookie: %w", err))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, &envelope{
		Email:        existingAdmin.Email,
		CreatedAt:    existingAdmin.CreatedAt,
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		Version:      existingAdmin.Version,
	}); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}

}

/*
 * @api {post} /v1/admin/logout Logout as Admin
 * @apiName LogoutAdmin
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Logout as Admin
 * @apiPermission none
 * @apiParam none
 */

func (app *application) adminLogoutHandler(w http.ResponseWriter, r *http.Request) {
	admin := getAdminFromCtx(r)

	if admin == nil {
		app.unauthorizedResponse(w, r, errors.New("unauthorized"))
		return
	}

	admin.RefreshToken = ""

	if err := app.store.Admins.Update(r.Context(), admin); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error updating refresh_token for admin: %w", err))
		return
	}

	clearCookie(w, "access_token")
	clearCookie(w, "refresh_token")

	if err := app.jsonResponse(w, http.StatusOK, fmt.Sprintf("admin with email id: %s logged out successfully", admin.Email)); err != nil {
		app.internalServerError(w, r, fmt.Errorf("error sending json response: %w", err))
		return
	}
}
