# 🗓️ EventSphere

EventSphere is a modern platform for **creating**, **listing**, and **booking events**, whether they’re **free** or **paid**. Built with performance and scalability in mind, it features a powerful backend written in Go and a seamless user experience on the frontend with React.

---

## 🚀 Features

- 📝 **Event Listings**: Clients can list events with details like title, description, date, price, and location.
- ✅ **Admin Approval**: Only admin-approved events are visible and bookable by users.
- 💳 **Free or Paid Bookings**: Events can be offered for free or with a booking fee.
- 🔐 **OAuth2 Authentication**: Secure login system using OAuth2.
- ⚡ **High Performance**: Optimized backend built with Go and Chi router.
- 💨 **Caching with Redis**: Fast retrieval of user and event data using Redis.
- 🎨 **Modern UI**: Clean, responsive frontend built with React, Tailwind CSS, and TypeScript.

---

## 🛠️ Tech Stack

### Backend

- **Language**: Go
- **Framework**: [Chi](https://github.com/go-chi/chi)
- **Authentication**: OAuth2
- **Database**: PostgreSQL
- **Caching**: Redis

### Frontend

- **Library**: React
- **Styling**: Tailwind CSS
- **Language**: TypeScript

---

## 🧩 Architecture

```
Client (React + TS + Tailwind)
    ↓
API Gateway (OAuth2-secured)
    ↓
Go Backend (Chi Router)
    ↓
PostgreSQL (Data Storage)
    ↔
Redis (Cache Layer for Users & Events)
```

---

## 👥 User Roles

- **Client**: Can create and manage their own event listings.
- **User**: Can browse and book approved events.
- **Admin**: Can approve or reject submitted events.

---

## 📌 Roadmap

- [ ] Payment integration (Stripe or Razorpay)
- [ ] Email confirmations for bookings
- [ ] Booking history and analytics for event creators
- [ ] Admin dashboard UI
- [ ] Pagination and search for events
