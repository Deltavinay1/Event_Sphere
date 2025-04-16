package main

import (
	"fmt"
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
)

type userKey string

const (
	userCtxKey userKey = "user"
)

func getUserFromCtx(r *http.Request) *store.User {
	user, _ := r.Context().Value(userCtxKey).(*store.User)

	return user
}

type createUserPayload struct {
	FullName   string `json:"full_name"`
	Email      string `json:"email"`
	ProfilePic string `json:"profile_pic"`
}

func (app *application) userLoginHandler(w http.ResponseWriter, r *http.Request) {
	var payload createUserPayload

	ctx := r.Context()

	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	user := &store.User{
		FullName:   payload.FullName,
		Email:      payload.Email,
		ProfilePic: payload.ProfilePic,
	}

	// check if the user already exists
	existingUser, err := app.store.Users.GetByEmail(ctx, user.Email)

	if err != nil {
		if err != store.ErrNotFound {
			app.internalServerError(w, r, fmt.Errorf("failed to get user by email: %w", err))
			return
		}
	}

	if existingUser != nil {
		accesToken, err := app.tokenManager.GenerateToken(token.ACCESS, existingUser.Email)

		if err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to generate access token: %w", err))
			return
		}

		refreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, existingUser.Email)

		if err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to generate refresh token: %w", err))
			return
		}

		existingUser.RefreshToken = refreshToken

		if err := app.store.Users.Update(ctx, existingUser); err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to update user: %w", err))
			return
		}

		if err := setCookie(w, "access_token", accesToken, token.ACCESS); err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to set access token cookie: %w", err))
			return
		}

		if err := setCookie(w, "refresh_token", refreshToken, token.REFRESH); err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to set refresh token cookie: %w", err))
			return
		}

		if err := app.jsonResponse(w, http.StatusOK, existingUser); err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
			return
		}

		return
	}

	if err := app.store.Users.Create(ctx, user); err != nil {
		app.internalServerError(w, r, err)
		return
	}

	accessToken, err := app.tokenManager.GenerateToken(token.ACCESS, user.Email, user.FullName, user.ID)

	if err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to generate access token: %w", err))
		return
	}

	refreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, user.Email, user.ID)

	if err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to generate refresh token: %w", err))
		return
	}

	user.RefreshToken = refreshToken

	if err := app.store.Users.Update(ctx, user); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to update user: %w", err))
		return
	}

	if err := setCookie(w, "access_token", accessToken, token.ACCESS); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to set access token cookie: %w", err))
		return
	}

	if err := setCookie(w, "refresh_token", refreshToken, token.REFRESH); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to set refresh token cookie: %w", err))
		return
	}

	type envelope struct {
		ID         int64  `json:"id"`
		Email      string `json:"email"`
		FullName   string `json:"full_name"`
		ProfilePic string `json:"profile_pic"`
		CreatedAt  string `json:"created_at"`
	}

	if err := app.jsonResponse(w, http.StatusOK, &envelope{
		ID:         user.ID,
		Email:      user.Email,
		FullName:   user.FullName,
		ProfilePic: user.ProfilePic,
		CreatedAt:  user.CreatedAt,
	}); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
		return
	}
}

func (app *application) userLogoutHandler(w http.ResponseWriter, r *http.Request) {
	user := getUserFromCtx(r)

	if user == nil {
		app.unauthorizedResponse(w, r, fmt.Errorf("user not found"))
		return
	}

	user.RefreshToken = ""

	if err := app.store.Users.Update(r.Context(), user); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to update user: %w", err))
		return
	}

	clearCookie(w, "access_token")
	clearCookie(w, "refresh_token")

	if err := app.jsonResponse(w, http.StatusOK, "user logged out successfully"); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
		return
	}
}
