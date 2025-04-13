package store

import "database/sql"

type ClientStore struct {
	db *sql.DB
}

/*
id BIGSERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(50) NOT NULL,
    phone_number VARCHAR(15),
    profile_pic TEXT,
    organisation VARCHAR(50),
    upi_id VARCHAR(20) NOT NULL,
    refresh_token TEXT,
    created_at TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
*/

type Client struct {
	ID           int64  `json:"id"`
	Email        string `json:"email"`
	FullName     string `json:"full_name"`
	PhoneNumber  string `json:"phone_number"`
	ProfilePic   string `json:"profile_pic"`
	Organisation string `json:"organisation"`
	UPIID        string `json:"upi_id"`
	RefreshToken string `json:"refresh_token"`
	CreatedAt    string `json:"created_at"`
	Version      int64  `json:"version"`
}
