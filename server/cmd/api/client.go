package main

import (
	"net/http"

	"github.com/eclairjit/event-sphere/core-server/internal/store"
)

type clientKey string

const clientCtxKey clientKey = "client"

func getClientFromCtx(r *http.Request) *store.Client {
	client, _ := r.Context().Value(clientCtxKey).(*store.Client)

	return client
}
