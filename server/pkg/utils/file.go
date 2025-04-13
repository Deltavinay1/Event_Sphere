package utils

import (
	"bytes"
	"context"
	"errors"
	"io"
	"mime/multipart"
	"net/http"
	"strings"

	"github.com/imagekit-developer/imagekit-go"
	"github.com/imagekit-developer/imagekit-go/api/uploader"
)

var (
	FOLDER             = "eventsphere"
	ErrInvalidFileType = errors.New("invalid file type")
)

type Params struct {
	PrivateKey  string
	PublicKey   string
	UrlEndpoint string
}

func isValidFileType(file []byte) bool {
	fileType := http.DetectContentType(file)
	return strings.HasPrefix(fileType, "image/")
}

// Upload uploads a file to ImageKit and returns the URL of the uploaded file.
func UploadFile(ctx context.Context, file multipart.File, fileNmae, urlEndpoint, privateKey, publicKey string) (string, error) {
	if urlEndpoint == "" {
		return "", errors.New("url endpoint is required")
	}

	if privateKey == "" {
		return "", errors.New("private key is required")
	}

	if publicKey == "" {
		return "", errors.New("public key is required")
	}

	fileBytes, err := io.ReadAll(file)

	if err != nil {
		return "", err
	}

	if !isValidFileType(fileBytes) {
		return "", ErrInvalidFileType
	}

	reader := bytes.NewReader(fileBytes)

	ik := imagekit.NewFromParams(imagekit.NewParams{
		PrivateKey:  privateKey,
		PublicKey:   publicKey,
		UrlEndpoint: urlEndpoint,
	})

	resp, err := ik.Uploader.Upload(ctx, reader, uploader.UploadParam{
		FileName:          fileNmae,
		Folder:            FOLDER,
		UseUniqueFileName: func(b bool) *bool { return &b }(true),
	})

	if err != nil {
		return "", err
	}

	return resp.Data.Url, nil
}
