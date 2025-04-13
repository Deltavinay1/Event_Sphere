package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
	"github.com/eclairjit/event-sphere/core-server/pkg/utils"
)

const (
	MAX_FILE_UPLOAD_SIZE = 10 << 20 // 10MB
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

func (app *application) fileUploadMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// limit the file upload size to 10MB
		r.ParseMultipartForm(MAX_FILE_UPLOAD_SIZE)

		file, handler, err := r.FormFile("banner_pic")

		if err != nil {
			app.badRequestResponse(w, r, fmt.Errorf("error extracting file: %w", err))
			return
		}

		if file == nil {
			app.badRequestResponse(w, r, fmt.Errorf("banner pic is required"))
			return
		}

		defer file.Close()

		// logs
		log.Printf("Uploaded File: %+v\n", handler.Filename)
		log.Printf("File Size: %+v\n", handler.Size)
		log.Printf("MIME Header: %+v\n", handler.Header)

		imageUrl, err := utils.UploadFile(r.Context(), file, handler.Filename, app.config.fileUpload.urlEndpoint, app.config.fileUpload.privateKey, app.config.fileUpload.publicKey)

		switch {
		case err == utils.ErrInvalidFileType:
			app.badRequestResponse(w, r, fmt.Errorf("invalid file type: %w", err))
		default:
			app.internalServerError(w, r, fmt.Errorf("error uploading file: %w", err))
		}

		ctx := context.WithValue(r.Context(), fileCtxKey, imageUrl)
		r = r.WithContext(ctx)

		next.ServeHTTP(w, r)

	})
}
