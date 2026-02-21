# 🔐 Admin API Documentation

## Base URL
```
http://localhost:5000/api/admin
https://backend-moon-production.up.railway.app/api/admin
```

---

## 📋 Bookings Management

### 1. Get All Bookings
**Endpoint:** `GET /api/admin/bookings`

**Query Parameters:**
- `status` - Filter by status (pending, approved, rejected, cancelled)
- `branch` - Filter by branch (naran, besar)
- `startDate` - Filter bookings from this date (ISO format)
- `endDate` - Filter bookings until this date (ISO format)
- `sortBy` - Sort field (default: -createdAt)

**Example Request:**
```bash
GET /api/admin/bookings?status=pending&branch=naran
```

**Response:**
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "branch": "naran",
      "date": "2026-03-01T00:00:00.000Z",
      "time": "07:00 PM",
      "guests": 4,
      "occasion": "birthday",
      "message": "Window seat please",
      "status": "pending",
      "approvalNote": "",
      "isClosed": false,
      "createdAt": "2026-02-20T10:30:00.000Z",
      "updatedAt": "2026-02-20T10:30:00.000Z"
    }
  ]
}
```

---

### 2. Get Single Booking
**Endpoint:** `GET /api/admin/bookings/:id`

**Response:**
```json
{
  "success": true,
  "data": { /* booking object */ }
}
```

---

### 3. Approve Booking
**Endpoint:** `POST /api/admin/bookings/:id/approve`

**Request Body:**
```json
{
  "approvalNote": "Your table is reserved! Looking forward to seeing you."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking approved successfully",
  "data": { /* updated booking */ }
}
```

**Side Effects:**
- Updates booking status to "approved"
- Sends approval email to customer
- Updates the `updatedAt` timestamp

---

### 4. Reject Booking
**Endpoint:** `POST /api/admin/bookings/:id/reject`

**Request Body:**
```json
{
  "approvalNote": "Unfortunately, we're fully booked for that time. Please try another slot."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking rejected successfully",
  "data": { /* updated booking */ }
}
```

**Side Effects:**
- Updates booking status to "rejected"
- Sends rejection email to customer with reason
- Updates the `updatedAt` timestamp

---

### 5. Close/Cancel Booking
**Endpoint:** `POST /api/admin/bookings/:id/close`

**Response:**
```json
{
  "success": true,
  "message": "Booking closed successfully",
  "data": { /* updated booking */ }
}
```

**Side Effects:**
- Sets `isClosed` to true
- Updates status to "cancelled"

---

### 6. Delete Booking
**Endpoint:** `DELETE /api/admin/bookings/:id`

**Response:**
```json
{
  "success": true,
  "message": "Booking deleted successfully"
}
```

---

## 📅 Slots Management

### 7. Get Available Slots
**Endpoint:** `GET /api/admin/slots`

**Query Parameters:**
- `branch` - Filter by branch (naran, besar) - if not provided, returns both
- `days` - Number of days to check (default: 30)

**Example Request:**
```bash
GET /api/admin/slots?branch=naran&days=7
```

**Response:**
```json
{
  "success": true,
  "count": 196,
  "data": [
    {
      "branch": "naran",
      "branchName": "Naran",
      "date": "2026-02-21",
      "time": "11:00 AM",
      "totalCapacity": 50,
      "booked": 12,
      "available": 38,
      "status": "available"
    },
    {
      "branch": "naran",
      "branchName": "Naran",
      "date": "2026-02-21",
      "time": "07:00 PM",
      "totalCapacity": 50,
      "booked": 48,
      "available": 2,
      "status": "limited"
    },
    {
      "branch": "besar",
      "branchName": "Besar",
      "date": "2026-02-22",
      "time": "08:00 PM",
      "totalCapacity": 40,
      "booked": 40,
      "available": 0,
      "status": "full"
    }
  ]
}
```

**Status Values:**
- `available` - More than 5 spots available
- `limited` - 1-5 spots available
- `full` - No spots available

**Time Slots:**
- Lunch: 11:00 AM - 2:30 PM (30 min intervals)
- Dinner: 6:00 PM - 9:30 PM (30 min intervals)

**Branch Capacities:**
- Naran: 50 guests
- Besar: 40 guests

---

## 📊 Reports & Analytics

### 8. Get Comprehensive Reports
**Endpoint:** `GET /api/admin/reports`

**Query Parameters:**
- `startDate` - Start date for report (ISO format)
- `endDate` - End date for report (ISO format)

**Example Request:**
```bash
GET /api/admin/reports?startDate=2026-02-01&endDate=2026-02-28
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total": 150,
      "pending": 25,
      "approved": 100,
      "rejected": 15,
      "cancelled": 10
    },
    "branchStats": {
      "naran": {
        "total": 90,
        "approved": 60,
        "pending": 15,
        "rejected": 10
      },
      "besar": {
        "total": 60,
        "approved": 40,
        "pending": 10,
        "rejected": 5
      }
    },
    "guestStats": {
      "total": 600,
      "average": 4.0
    },
    "occasions": {
      "birthday": 30,
      "anniversary": 20,
      "business": 25,
      "family": 40,
      "other": 15
    },
    "estimatedRevenue": 30000,
    "recentBookings": [ /* 10 most recent */ ],
    "upcomingBookings": [ /* 10 upcoming */ ]
  }
}
```

---

### 9. Get Dashboard Summary
**Endpoint:** `GET /api/admin/dashboard`

**Response:**
```json
{
  "success": true,
  "data": {
    "today": 8,
    "pending": 25,
    "thisWeek": 42,
    "thisMonth": 150
  }
}
```

**Fields:**
- `today` - Number of bookings today
- `pending` - Total pending bookings
- `thisWeek` - Bookings this week
- `thisMonth` - Bookings this month

---

## 🎨 Email Templates

### Approval Email Features:
- ✅ Celebratory green gradient header
- ✅ Complete booking details
- ✅ Custom admin message/note
- ✅ Important reminders
- ✅ Contact information
- ✅ Professional mobile-responsive design

### Rejection Email Features:
- ❌ Empathetic red gradient header
- ❌ Clear rejection reason
- ❌ Alternative booking suggestions
- ❌ Link to make new reservation
- ❌ Contact information for assistance

---

## 🔒 Security Notes

⚠️ **IMPORTANT**: These endpoints currently have NO AUTHENTICATION for development purposes.

**For Production, implement:**
1. **Authentication Middleware**
   ```javascript
   router.use(authenticateAdmin);
   ```

2. **JWT Token Verification**
   ```javascript
   const token = req.headers.authorization?.split(' ')[1];
   ```

3. **Role-Based Access Control (RBAC)**
   ```javascript
   router.use(requireRole(['admin', 'manager']));
   ```

4. **Rate Limiting**
   ```javascript
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100
   });
   ```

5. **Input Validation**
   ```javascript
   body('approvalNote').trim().isLength({ max: 500 })
   ```

---

## 📝 Testing with cURL

### Approve a Booking:
```bash
curl -X POST http://localhost:5000/api/admin/bookings/65f1234567890abcdef12345/approve \
  -H "Content-Type: application/json" \
  -d '{"approvalNote": "Your reservation is confirmed!"}'
```

### Reject a Booking:
```bash
curl -X POST http://localhost:5000/api/admin/bookings/65f1234567890abcdef12345/reject \
  -H "Content-Type: application/json" \
  -d '{"approvalNote": "Sorry, fully booked for that time."}'
```

### Get All Pending Bookings:
```bash
curl http://localhost:5000/api/admin/bookings?status=pending
```

### Get Available Slots for Next 7 Days:
```bash
curl http://localhost:5000/api/admin/slots?days=7
```

### Get Reports:
```bash
curl http://localhost:5000/api/admin/reports
```

---

## 🚀 Quick Start

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Test the admin endpoints:**
   ```bash
   # Get all bookings
   curl http://localhost:5000/api/admin/bookings

   # Get dashboard summary
   curl http://localhost:5000/api/admin/dashboard
   ```

3. **Configure email settings in `.env`:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   EMAIL_FROM="Moon Restaurant <noreply@moonrestaurant.com>"
   RESTAURANT_EMAIL=admin@moonrestaurant.com
   RESTAURANT_PHONE=+1234567890
   FRONTEND_URL=http://localhost:3000
   ```

---

## 📞 Support

For questions or issues with the admin API, check:
1. Server logs for errors
2. MongoDB connection status
3. Email configuration in `.env`
4. Network connectivity to Railway deployment

---

**Built with ❤️ for Moon Restaurant**
