package main

import (
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/eclairjit/event-sphere/core-server/internal/env"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
)

var (
	ErrInvalidCookieType error = errors.New("invalid cookie type")
)

/*
 *	@params:
 *		w http.ResponseWriter: The HTTP response writer to set the cookie on.
 *		name string: The name of the cookie.
 *		value string: The value of the cookie.
 *		maxAge int: The maximum age of the cookie in hours.
 *	@returns: None
 *	@throws: None
 *	@Description: This function sets a cookie in the HTTP response with the given name, value, and max age.
 *	@Note: The cookie is set to be HttpOnly and Secure, which means it cannot be accessed via JavaScript and will only be sent over HTTPS.
 */

func setCookie(w http.ResponseWriter, name, value string, cookieType token.CookieType) error {
	var maxAge int // in hours

	switch cookieType {
	case token.ACCESS:
		duration, err := time.ParseDuration(env.GetString("JWT_ACCESS_TOKEN_EXPIRY", "1h"))

		if err != nil {
			return err
		}

		maxAge = int(duration.Hours())

	case token.REFRESH:
		duration, err := time.ParseDuration(env.GetString("JWT_REFRESH_TOKEN_EXPIRY", "720h"))

		if err != nil {
			return err
		}

		maxAge = int(duration.Hours())

	default:
		return ErrInvalidCookieType
	}

	fmt.Printf("Setting cookie %s with value %s and max age %d hours\n", name, value, maxAge)

	c := &http.Cookie{
		Name:     name,
		Value:    value,
		MaxAge:   maxAge * 60 * 60,
		HttpOnly: true,
		Secure:   true,
	}

	http.SetCookie(w, c)

	return nil
}

/*
 * 	@params:
 *		w http.ResponseWriter: The HTTP response writer to clear the cookie on.
 *		name string: The name of the cookie to clear.
 *	@returns: None
 *	@throws: None
 *	@Description: This function clears a cookie in the HTTP response by setting its MaxAge to -1.
 *	@Note: The cookie is set to be HttpOnly and Secure, which means it cannot be accessed via JavaScript and will only be sent over HTTPS.
 */

func clearCookie(w http.ResponseWriter, name string) {
	c := &http.Cookie{
		Name:     name,
		Value:    "",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   true,
	}

	http.SetCookie(w, c)
}
