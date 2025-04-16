package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
	"github.com/eclairjit/event-sphere/core-server/pkg/utils"
)

const (
	MAX_FILE_UPLOAD_SIZE = 10 << 20 // 100MB
)

// authentication middleware for admin
func (app *application) adminAuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// check if access token is set in cookies
		accessToken, err := r.Cookie("access_token")

		// error accessing access token cookie, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting access token: %w", err))
			return
		}

		var data *token.Data

		// if access token is set, verify it
		if accessToken != nil && accessToken.Value != "" {
			data, err = app.tokenManager.VerifyToken(accessToken.Value)

			// if access token is valid, get the admin from the db
			if err == nil {
				admin, err := app.store.Admins.GetByEmail(r.Context(), data.Email)

				// in case of any error fetching admin, clear all cookies and return error response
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

				// if admin is found, set the admin in the context and call the next handler
				ctx := context.WithValue(r.Context(), adminCtxKey, admin)

				next.ServeHTTP(w, r.WithContext(ctx))
			}
		}

		// if access token is not set or invalid, check for refresh token
		refreshToken, err := r.Cookie("refresh_token")

		// error accessing refresh token cookie, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting refresh token: %w", err))
			return
		}

		// if refresh token is not set or empty, clear all cookies and return error response
		if refreshToken == nil || refreshToken.Value == "" {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.missingRefreshTokenResponse(w, r)
			return
		}

		// verify the refresh token
		data, err = app.tokenManager.VerifyToken(refreshToken.Value)

		// if refresh token is invalid, clear all cookies and return error response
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

		// if refresh token is valid, get the admin from the db
		admin, err := app.store.Admins.GetByEmail(r.Context(), data.Email)

		// in case of any error fetching admin, clear all cookies and return error response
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

		// if admin is found, generate a new access token and refresh token
		// and set them in the cookies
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

		newRefreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, data.Email)

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error generating new refresh token: %w", err))
			return
		}

		// also update the refresh token in the db
		admin.RefreshToken = newRefreshToken

		if err := app.store.Admins.Update(r.Context(), admin); err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error updating admin: %w", err))
			return
		}

		if err := setCookie(w, "refresh_token", newRefreshToken, token.REFRESH); err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error setting refresh token cookie: %w", err))
			return
		}

		// set the admin in the context and call the next handler
		ctx := context.WithValue(r.Context(), adminCtxKey, admin)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// authentication middleware for client
func (app *application) clientAuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// check if access token is set in cookies
		accessToken, err := r.Cookie("access_token")

		// error accessing access token cookie, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting access token: %w", err))
			return
		}

		var data *token.Data

		// if access token is set, verify it
		if accessToken != nil && accessToken.Value != "" {
			data, err = app.tokenManager.VerifyToken(accessToken.Value)

			// if access token is valid, get the admin from the db
			if err == nil {
				client, err := app.store.Clients.GetByEmail(r.Context(), data.Email)

				// in case of any error fetching client, clear all cookies and return error response
				if err != nil {
					clearCookie(w, "access_token")
					clearCookie(w, "refresh_token")

					if err == store.ErrNotFound {
						app.unauthorizedResponse(w, r, fmt.Errorf("client not found: %s", data.Email))
						return
					}

					app.internalServerError(w, r, fmt.Errorf("error fetching client: %w", err))
					return
				}

				// if admin is found, set the admin in the context and call the next handler
				ctx := context.WithValue(r.Context(), clientCtxKey, client)

				next.ServeHTTP(w, r.WithContext(ctx))
			}
		}

		// if access token is not set or invalid, check for refresh token
		refreshToken, err := r.Cookie("refresh_token")

		// error accessing refresh token cookie, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting refresh token: %w", err))
			return
		}

		// if refresh token is not set or empty, clear all cookies and return error response
		if refreshToken == nil || refreshToken.Value == "" {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.missingRefreshTokenResponse(w, r)
			return
		}

		// verify the refresh token
		data, err = app.tokenManager.VerifyToken(refreshToken.Value)

		// if refresh token is invalid, clear all cookies and return error response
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

		// if refresh token is valid, get the client from the db
		client, err := app.store.Clients.GetByEmail(r.Context(), data.Email)

		// in case of any error fetching client, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")

			if err == store.ErrNotFound {
				app.unauthorizedResponse(w, r, fmt.Errorf("client not found: %s", data.Email))
				return
			}

			app.internalServerError(w, r, fmt.Errorf("error fetching client: %w", err))
			return
		}

		// if client is found, generate a new access token and refresh token
		// and set them in the cookies
		newAccessToken, err := app.tokenManager.GenerateToken(token.ACCESS, data.Email, data.ID)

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

		newRefreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, data.Email)

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error generating new refresh token: %w", err))
			return
		}

		// also update the refresh token in the db
		client.RefreshToken = newRefreshToken

		if err := app.store.Clients.Update(r.Context(), client); err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error updating admin: %w", err))
			return
		}

		if err := setCookie(w, "refresh_token", newRefreshToken, token.REFRESH); err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error setting refresh token cookie: %w", err))
			return
		}

		// set the client in the context and call the next handler
		ctx := context.WithValue(r.Context(), clientCtxKey, client)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// authentication middleware for user
func (app *application) userAuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// check if access token is set in cookies
		accessToken, err := r.Cookie("access_token")

		// error accessing access token cookie, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting access token: %w", err))
			return
		}

		var data *token.Data

		// if access token is set, verify it
		if accessToken != nil && accessToken.Value != "" {
			data, err = app.tokenManager.VerifyToken(accessToken.Value)

			// if access token is valid, get the admin from the db
			if err == nil {
				user, err := app.store.Users.GetByEmail(r.Context(), data.Email)

				// in case of any error fetching client, clear all cookies and return error response
				if err != nil {
					clearCookie(w, "access_token")
					clearCookie(w, "refresh_token")

					if err == store.ErrNotFound {
						app.unauthorizedResponse(w, r, fmt.Errorf("user not found: %s", data.Email))
						return
					}

					app.internalServerError(w, r, fmt.Errorf("error fetching user: %w", err))
					return
				}

				// if admin is found, set the admin in the context and call the next handler
				ctx := context.WithValue(r.Context(), userCtxKey, user)

				next.ServeHTTP(w, r.WithContext(ctx))
			}
		}

		// if access token is not set or invalid, check for refresh token
		refreshToken, err := r.Cookie("refresh_token")

		// error accessing refresh token cookie, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.unauthorizedResponse(w, r, fmt.Errorf("error extracting refresh token: %w", err))
			return
		}

		// if refresh token is not set or empty, clear all cookies and return error response
		if refreshToken == nil || refreshToken.Value == "" {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.missingRefreshTokenResponse(w, r)
			return
		}

		// verify the refresh token
		data, err = app.tokenManager.VerifyToken(refreshToken.Value)

		// if refresh token is invalid, clear all cookies and return error response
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

		// if refresh token is valid, get the client from the db
		user, err := app.store.Users.GetByEmail(r.Context(), data.Email)

		// in case of any error fetching client, clear all cookies and return error response
		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")

			if err == store.ErrNotFound {
				app.unauthorizedResponse(w, r, fmt.Errorf("client not found: %s", data.Email))
				return
			}

			app.internalServerError(w, r, fmt.Errorf("error fetching client: %w", err))
			return
		}

		// if client is found, generate a new access token and refresh token
		// and set them in the cookies
		newAccessToken, err := app.tokenManager.GenerateToken(token.ACCESS, data.Email, data.ID)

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

		newRefreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, data.Email)

		if err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error generating new refresh token: %w", err))
			return
		}

		// also update the refresh token in the db
		user.RefreshToken = newRefreshToken

		if err := app.store.Users.Update(r.Context(), user); err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error updating admin: %w", err))
			return
		}

		if err := setCookie(w, "refresh_token", newRefreshToken, token.REFRESH); err != nil {
			clearCookie(w, "access_token")
			clearCookie(w, "refresh_token")
			app.internalServerError(w, r, fmt.Errorf("error setting refresh token cookie: %w", err))
			return
		}

		// set the client in the context and call the next handler
		ctx := context.WithValue(r.Context(), clientCtxKey, user)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// file upload middleware
func (app *application) fileUploadMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		// limit the file upload size to 10MB
		if err := r.ParseMultipartForm(MAX_FILE_UPLOAD_SIZE); err != nil {
			app.badRequestResponse(w, r, fmt.Errorf("error parsing form: %w", err))
			return
		}

		file, handler, err := r.FormFile("banner_pic")

		if err != nil {
			if err == http.ErrMissingFile {
				app.badRequestResponse(w, r, fmt.Errorf("banner pic is required"))
				return
			}

			app.badRequestResponse(w, r, fmt.Errorf("error extracting file: %w", err))
			return
		}

		defer file.Close()

		imageUrl, err := utils.UploadFile(r.Context(), file, handler.Filename, app.config.fileUpload.urlEndpoint, app.config.fileUpload.privateKey, app.config.fileUpload.publicKey)

		if err != nil {
			if err == utils.ErrInvalidFileType {
				app.badRequestResponse(w, r, fmt.Errorf("invalid file type: %w", err))
				return
			}

			app.internalServerError(w, r, fmt.Errorf("error uploading file: %w", err))
			return
		}

		ctx := context.WithValue(r.Context(), fileCtxKey, imageUrl)
		r = r.WithContext(ctx)

		next.ServeHTTP(w, r)

	})
}
