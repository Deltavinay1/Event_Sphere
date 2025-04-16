package main

import (
	"fmt"
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
)

type clientKey string

const (
	clientCtxKey     clientKey = "client"
	userInfoEndpoint string    = "https://www.googleapis.com/oauth2/v2/userinfo"
)

func getClientFromCtx(r *http.Request) *store.Client {
	client, _ := r.Context().Value(clientCtxKey).(*store.Client)

	return client
}

type createClientPayload struct {
	FullName   string `json:"full_name"`
	Email      string `json:"email"`
	ProfilePic string `json:"profile_pic"`
}

func (app *application) clientLoginHandler(w http.ResponseWriter, r *http.Request) {
	var payload createClientPayload

	ctx := r.Context()

	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	client := &store.Client{
		FullName:   payload.FullName,
		Email:      payload.Email,
		ProfilePic: payload.ProfilePic,
	}

	// check if the client already exists
	existingClient, err := app.store.Clients.GetByEmail(ctx, client.Email)

	if err != nil {
		if err != store.ErrNotFound {
			app.internalServerError(w, r, fmt.Errorf("failed to get client by email: %w", err))
			return
		}
	}

	if existingClient != nil {
		accesToken, err := app.tokenManager.GenerateToken(token.ACCESS, existingClient.Email)

		if err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to generate access token: %w", err))
			return
		}

		refreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, existingClient.Email)

		if err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to generate refresh token: %w", err))
			return
		}

		existingClient.RefreshToken = refreshToken

		if err := app.store.Clients.Update(ctx, existingClient); err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to update client: %w", err))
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

		if err := app.jsonResponse(w, http.StatusOK, existingClient); err != nil {
			app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
			return
		}

		return
	}

	if err := app.store.Clients.Create(ctx, client); err != nil {
		app.internalServerError(w, r, err)
		return
	}

	accessToken, err := app.tokenManager.GenerateToken(token.ACCESS, client.Email, client.FullName, client.ID)

	if err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to generate access token: %w", err))
		return
	}

	refreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, client.Email, client.ID)

	if err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to generate refresh token: %w", err))
		return
	}

	client.RefreshToken = refreshToken

	if err := app.store.Clients.Update(ctx, client); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to update client: %w", err))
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

		CreatedAt string `json:"created_at"`
	}

	if err := app.jsonResponse(w, http.StatusOK, &envelope{
		ID:         client.ID,
		Email:      client.Email,
		FullName:   client.FullName,
		ProfilePic: client.ProfilePic,
		CreatedAt:  client.CreatedAt,
	}); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
		return
	}
}

func (app *application) clientLogoutHandler(w http.ResponseWriter, r *http.Request) {
	client := getClientFromCtx(r)

	if client == nil {
		app.unauthorizedResponse(w, r, fmt.Errorf("client not found"))
		return
	}

	client.RefreshToken = ""

	if err := app.store.Clients.Update(r.Context(), client); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to update client: %w", err))
		return
	}

	clearCookie(w, "access_token")
	clearCookie(w, "refresh_token")

	if err := app.jsonResponse(w, http.StatusOK, "client logged out successfully"); err != nil {
		app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
		return
	}
}

// func getUserInfo(accessToken string) (map[string]any, error) {
// 	resp, err := http.Get(fmt.Sprintf("%s?access_token=%s", userInfoEndpoint, accessToken))

// 	if err != nil {
// 		return nil, fmt.Errorf("failed to get user info: %w", err)
// 	}

// 	defer resp.Body.Close()

// 	var userInfo map[string]any

// 	if err := json.NewDecoder(resp.Body).Decode(&userInfo); err != nil {
// 		return nil, fmt.Errorf("failed to decode user info: %w", err)
// 	}

// 	return userInfo, nil
// }

// func (app *application) googleCallbackHandler(w http.ResponseWriter, r *http.Request) {
// 	code := r.URL.Query().Get("code")

// 	ctx := r.Context()

// 	oAuthToken, err := app.config.oAuth.Exchange(ctx, code)

// 	if err != nil {
// 		app.badRequestResponse(w, r, fmt.Errorf("failed to exchange token: %w", err))
// 		return
// 	}

// 	userInnfo, err := getUserInfo(oAuthToken.AccessToken)

// 	if err != nil {
// 		app.internalServerError(w, r, fmt.Errorf("failed to get user info: %w", err))
// 		return
// 	}

// 	refreshToken, err := app.tokenManager.GenerateToken(token.REFRESH, userInnfo["email"].(string), userInnfo["name"].(string))

// 	if err != nil {
// 		app.internalServerError(w, r, fmt.Errorf("failed to generate refresh token: %w", err))
// 		return
// 	}

// 	if err := app.jsonResponse(w, http.StatusOK, map[string]any{
// 		"refresh_token": refreshToken,
// 	}); err != nil {
// 		app.internalServerError(w, r, fmt.Errorf("failed to send json response: %w", err))
// 		return
// 	}
// }
