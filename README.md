# Moon Restaurant Backend API

Backend server for Moon Restaurant built with Node.js, Express, MongoDB, and Nodemailer.

## Features

- **Bookings API** - Create, read, update, and delete bookings
- **Reviews API** - Submit and manage customer reviews
- **Email Notifications** - Automated booking confirmation emails via Nodemailer
- **MongoDB** - Data persistence with Mongoose ODM

## Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your configuration:
   - `MONGODB_URI` - Your MongoDB connection string
   - `EMAIL_USER` - Your email address (Gmail recommended)
   - `EMAIL_PASS` - Your email app password
   - `RESTAURANT_EMAIL` - Email to receive booking notifications

3. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## API Endpoints

### Bookings

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create a new booking |
| GET | `/api/bookings` | Get all bookings |
| GET | `/api/bookings/:id` | Get single booking |
| PUT | `/api/bookings/:id/status` | Update booking status |
| DELETE | `/api/bookings/:id` | Delete booking |

### Reviews

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reviews` | Submit a new review |
| GET | `/api/reviews` | Get approved reviews |
| GET | `/api/reviews/all` | Get all reviews (admin) |
| GET | `/api/reviews/:id` | Get single review |
| PUT | `/api/reviews/:id/approve` | Approve/unapprove review |
| DELETE | `/api/reviews/:id` | Delete review |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check API status |

## Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Google account
2. Generate an App Password: Google Account > Security > App Passwords
3. Use the app password in `EMAIL_PASS`

## Folder Structure

```
backend/
├── config/
│   └── db.js           # MongoDB connection
├── middleware/
│   └── errorHandler.js # Global error handler
├── models/
│   ├── Booking.js      # Booking schema
│   └── Review.js       # Review schema
├── routes/
│   ├── bookings.js     # Booking routes
│   └── reviews.js      # Review routes
├── utils/
│   └── sendEmail.js    # Email utilities
├── .env.example        # Environment variables template
├── package.json
├── server.js           # Entry point
└── README.md
```
