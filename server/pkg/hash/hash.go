package hash

import (
	"golang.org/x/crypto/bcrypt"
)

type Manager struct {
	cost int
}

func NewManager(cost ...int) *Manager {
	c := bcrypt.DefaultCost // deafault cost is 10

	// if more than one cost is provided, use the first one
	if len(cost) > 0 {
		c = cost[0]
	}

	return &Manager{
		cost: c,
	}
}

func (m *Manager) HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), m.cost)

	if err != nil {
		return "", err
	}

	return string(bytes), nil
}

func (m *Manager) ComparePassword(hashedPassword, password string) error {
	return bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(password))
}
