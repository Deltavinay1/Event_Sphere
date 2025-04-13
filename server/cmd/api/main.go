package main

import (
	"log"

	"github.com/eclairjit/event-sphere/core-server/internal/db"
	"github.com/eclairjit/event-sphere/core-server/internal/env"
	"github.com/eclairjit/event-sphere/core-server/internal/store"
	"github.com/eclairjit/event-sphere/core-server/pkg/hash"
	"github.com/eclairjit/event-sphere/core-server/pkg/token"
	"github.com/joho/godotenv"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Fatal(err)
	}

	cfg := config{
		addr: env.GetString("ADDR", ":8080"),
		db: dbConfig{
			addr:         env.GetString("DB_ADDR", "postgres://admin@localhost/eventsphere?sslmode=disable"),
			maxOpenConns: env.GetInt("DB_MAX_OPEN_CONNS", 30),
			maxIdleConns: env.GetInt("DB_MAX_IDLE_CONNS", 30),
			maxIdleTime:  env.GetString("DB_MAX_IDLE_TIME", "15m"),
		},
		env: env.GetString("ENV", "development"),
		oAuth: &oauth2.Config{
			ClientID:     env.GetString("GOOGLE_CLIENT_ID", ""),
			ClientSecret: env.GetString("GOOGLE_CLIENT_SECRET", ""),
			RedirectURL:  env.GetString("GOOGLE_REDIRECT_URL", ""),
			Scopes:       []string{"profile", "email"},
			Endpoint:     google.Endpoint,
		},
		fileUpload: fileUploadConfig{
			urlEndpoint: env.GetString("FILE_UPLOAD_URL_ENDPOINT", ""),
			privateKey:  env.GetString("FILE_UPLOAD_PRIVATE_KEY", ""),
			publicKey:   env.GetString("FILE_UPLOAD_PUBLIC_KEY", ""),
		},
	}

	db, err := db.New(
		cfg.db.addr,
		cfg.db.maxOpenConns,
		cfg.db.maxIdleConns,
		cfg.db.maxIdleTime,
	)

	if err != nil {
		log.Panic(err)
	}

	defer db.Close()

	tm, err := token.NewManager()

	if err != nil {
		log.Panic(err)
	}

	hm := hash.NewManager()

	app := &application{
		config:       cfg,
		store:        store.New(db),
		tokenManager: tm,
		hashManager:  hm,
	}

	mux := app.mount()

	log.Fatal(app.run(mux))
}
