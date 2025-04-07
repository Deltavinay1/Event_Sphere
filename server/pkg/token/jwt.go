package token

import (
	"errors"
	"time"

	"github.com/eclairjit/event-sphere/core-server/internal/env"
	"github.com/golang-jwt/jwt/v5"
)

type CookieType string

var (
	DEFAULT_ISSUER string     = "eventsphere"
	ACCESS         CookieType = "access"
	REFRESH        CookieType = "refresh"
)

type Manager struct {
	secretKey          []byte
	issuer             string
	accessTokenExpiry  string // in hours
	refreshTokenExpiry string // in hours
}

type Data struct {
	ID       int64  `json:"id"`
	Email    string `json:"email"`
	FullName string `json:"full_name"`
}

type CustomClaims struct {
	Data Data `json:"data"`
	jwt.RegisteredClaims
}

// NewManager creates a new JWT manager with the secret key and issuer from environment variables
func NewManager() (*Manager, error) {
	key := env.GetString("JWT_SECRET_KEY", "")

	if key == "" {
		return nil, errors.New("JWT_SECRET_KEY is not set")
	}

	issuer := env.GetString("JWT_ISSUER", DEFAULT_ISSUER)
	accessTokenExpiry := env.GetString("JWT_ACCESS_TOKEN_EXPIRY", "1h")
	refreshTokenExpiry := env.GetString("JWT_REFRESH_TOKEN_EXPIRY", "720h")

	return &Manager{
		secretKey:          []byte(key),
		issuer:             issuer,
		accessTokenExpiry:  accessTokenExpiry,
		refreshTokenExpiry: refreshTokenExpiry,
	}, nil
}

// GenerateToken generates a new JWT token with the given user ID, email, and full name
func (m *Manager) GenerateToken(cookieType CookieType, email string, options ...any) (string, error) {
	var expiryDuration time.Duration
	var err error

	switch cookieType {
	case ACCESS:
		expiryDuration, err = time.ParseDuration(m.accessTokenExpiry)

		if err != nil {
			return "", err
		}

	case REFRESH:
		expiryDuration, err = time.ParseDuration(m.refreshTokenExpiry)

		if err != nil {
			return "", err
		}

	default:
		return "", errors.New("invalid cookie type")
	}

	// fmt.Printf("Generating %s token for email: %s with expiry: %s\n", cookieType, email, expiryDuration)

	var id int64 = -1
	var fullName string = ""

	for _, option := range options {
		switch val := option.(type) {
		case int64:
			id = val
		case string:
			fullName = val
		default:
			return "", errors.New("invalid argument type")
		}
	}

	data := Data{
		ID:       id,
		Email:    email,
		FullName: fullName,
	}

	claims := CustomClaims{
		Data: data,
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    m.issuer,
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(expiryDuration)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	return token.SignedString(m.secretKey)
}

// VerifyToken verifies the given JWT token string and returns the claims if valid
func (m *Manager) VerifyToken(tokenString string) (*Data, error) {
	token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(token *jwt.Token) (any, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}

		return m.secretKey, nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*CustomClaims); ok && token.Valid {
		return &claims.Data, nil
	}

	return nil, errors.New("invalid token")
}
