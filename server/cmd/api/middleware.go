package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
)

func (app *application) adminAuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		accessToken, err := r.Cookie("access_token")

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting access token: %w", err))
			return
		}

		var data *token.Data

		if accessToken != nil && accessToken.Value != "" {
			data, err = app.tokenManager.VerifyToken(accessToken.Value)

			if err != nil {
				clearCookie(w, "access_token")
				clearCookie(w, "refresh_token")
				app.unauthorizedResponse(w, r, fmt.Errorf("error verifying access token: %w", err))
				return
			}

			if data == nil {
				clearCookie(w, "access_token")
				clearCookie(w, "refresh_token")
				app.unauthorizedResponse(w, r, errors.New("corrupted access token"))
				return
			}
		}

		refreshToken, err := r.Cookie("refresh_token")

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting refresh token: %w", err))
			return
		}

		if refreshToken == nil || refreshToken.Value == "" {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.missingRefreshTokenResponse(w, r)
			return
		}

		data, err = app.tokenManager.VerifyToken(refreshToken.Value)

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error verifying refresh token: %w", err))
			return
		}

		if data == nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, errors.New("corrupted refresh token"))
			return
		}

		admin, err := app.store.Admins.GetByEmail(r.Context(), data.Email)

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")

			if err == store.ErrNotFound {
				app.unauthorizedResponse(w, r, fmt.Errorf("admin not found: %s", data.Email))
				return
			}

			app.internalServerError(w, r, fmt.Errorf("error fetching admin: %w", err))
			return
		}

		newAccessToken, err := app.tokenManager.GenerateToken(token.ACCESS, data.Email)

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error generating new access token: %w", err))
			return
		}

		if err := setCookie(w, "access_token", newAccessToken, token.ACCESS); err != nil {
			clearCookie(w, "access_token")
			app.internalServerError(w, r, fmt.Errorf("error setting access token cookie: %w", err))
			return
		}

		ctx := context.WithValue(r.Context(), adminCtxKey, admin)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
