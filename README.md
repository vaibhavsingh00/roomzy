# 🏠 Roomzy — AI-Powered PG, Room, Flat & Roommate Discovery Platform

> A full-stack rental and relocation platform built to solve the real-world accommodation challenges faced by students, freshers, interns, and working professionals moving to a new city.

---

## 🚀 Why I Built This

While relocating to Noida for job opportunities, I faced several challenges:

* Fake and outdated property listings
* Unresponsive property owners
* Expensive broker commissions
* Difficulty finding trusted roommates
* Lack of information about safe localities
* Wasting time visiting unsuitable properties
* No way to compare locations before arriving in the city

Finding accommodation became harder than finding the job itself.

To solve this problem, I built **Roomzy**, a platform that helps people discover, compare, communicate, and book accommodations remotely before relocation.

---

# 🎯 Problem Statement

Every year millions of people move to cities like:

* Noida
* Bangalore
* Pune
* Hyderabad
* Gurgaon
* Mumbai

for jobs, internships, education, and career opportunities.

Most rental platforms only provide listings.

Roomzy goes beyond listings by helping users:

✅ Find verified accommodations

✅ Compare localities

✅ Search remotely

✅ Match with compatible roommates

✅ Schedule visits

✅ Communicate securely

✅ Complete bookings online

---

# ✨ Core Features

## 🏘 Multi-Property Discovery

Search and filter:

* PGs
* Private Rooms
* Flats
* Shared Accommodations
* Roommates

Advanced filtering:

* Budget
* Gender Preference
* Occupancy
* Furnishing Status
* Amenities
* Nearby Colleges
* Nearby Offices

---

## 🤖 AI Room Match Engine

Natural language property search:

> "Find a PG near Sector 62 Noida under ₹8000"

AI analyzes:

* Budget compatibility
* Location relevance
* Semantic similarity
* Safety factors
* User preferences

and generates intelligent match scores.

---

## 👥 AI Roommate Matching

Compatibility-based roommate recommendations using:

* Lifestyle preferences
* Food habits
* Budget
* Work schedules
* Smoking preferences
* Personal interests

---

## 🌍 Relocation Assistant

Helps users relocate confidently before arriving in a city.

Features:

* Rent comparison
* City comparison
* Locality insights
* Transportation guidance
* Relocation checklist
* Safety information

---

## 🗺 Interactive Map Explorer

Google Maps integration provides:

* Property locations
* Nearby metro stations
* Colleges
* Offices
* Hospitals
* Restaurants
* Landmarks

---

## 💬 Real-Time Communication

Powered by Socket.IO:

* Instant messaging
* Property discussions
* Visit scheduling
* Secure communication

---

## 🔓 Contact Unlock Monetization

Owner details remain protected until unlock.

Supports:

* Free trial unlocks
* Subscription unlocks
* Pay-per-contact unlocks

---

## 📅 Booking Management System

Users can:

* Schedule visits
* Reserve rooms
* Pay booking advances
* Track booking status

Owners can:

* Accept requests
* Reject requests
* Manage bookings

---

## ⭐ Review & Rating System

Verified tenants can:

* Leave reviews
* Rate accommodations
* Improve platform trust

---

## 📊 Owner Analytics Dashboard

Owners can:

* Track listing performance
* Monitor leads
* Analyze bookings
* Manage properties
* Purchase featured listings

---

# 💰 Revenue Model

### Subscription Plans

#### Seeker Plans

| Plan         | Price      |
| ------------ | ---------- |
| Starter      | ₹99/month  |
| Pro          | ₹299/month |
| Premium Plus | ₹499/month |

#### Owner Plans

| Plan     | Price      |
| -------- | ---------- |
| Silver   | ₹199/month |
| Gold     | ₹499/month |
| Platinum | ₹999/month |

### Additional Revenue Streams

* Contact Unlock Fees
* Booking Commission
* Featured Listings
* Advertisement Placements
* Premium Property Promotions

---

# 🛠 Technology Stack

| Layer                  | Technology                            |
| ---------------------- | ------------------------------------- |
| Frontend               | Next.js 14, React.js, Tailwind CSS    |
| Backend                | Node.js, Express.js, TypeScript       |
| Database               | MongoDB, Mongoose                     |
| Authentication         | JWT Authentication                    |
| Payments               | Razorpay                              |
| Realtime Communication | Socket.IO                             |
| Media Storage          | Cloudinary                            |
| Maps & Location        | Google Maps API                       |
| AI Layer               | Gemini Embeddings / OpenAI Embeddings |
| Deployment             | Vercel, Railway, Render, AWS          |

---

# 🏗 System Architecture

```text
Client (Next.js Frontend)
          │
          ▼
Express REST API
          │
 ┌────────┼─────────┬────────┐
 ▼        ▼         ▼        ▼
MongoDB Razorpay Cloudinary Socket.IO
          │
          ▼
AI Recommendation Engine
          │
          ▼
Room Match + Roommate Match
```

---

# 📂 Project Structure

```bash
pg-platform/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── models/
│   │   └── sockets/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── admin/
│
├── package.json
└── README.md
```

---

# 🔌 API Highlights

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
```

### Listings

```http
GET /api/listings
POST /api/listings
PUT /api/listings/:id
DELETE /api/listings/:id
```

### AI Matching

```http
POST /api/ai/match-rooms
GET /api/ai/recommendations
POST /api/ai/roommate-profile
GET /api/ai/roommate-matches
```

### Payments

```http
POST /api/payments/verify
POST /api/payments/webhook
POST /api/payments/subscriptions/seeker
```

### Bookings

```http
POST /api/bookings
GET /api/bookings
```

---

# 🗄 Database Collections

* Users
* Listings
* Subscriptions
* Payments
* Transactions
* ContactUnlocks
* Bookings
* Messages
* Notifications
* Reviews
* Reports
* Advertisements
* OwnerAnalytics

---

# 🚀 Production Features

✅ JWT Authentication

✅ Role-Based Access Control

✅ Razorpay Payment Integration

✅ Subscription Management

✅ AI Recommendation Engine

✅ Real-Time Messaging

✅ Cloudinary Image Uploads

✅ Google Maps Integration

✅ Admin Dashboard

✅ Booking Workflow

✅ Analytics System

✅ Relocation Assistant

---

# 🎯 Future Roadmap

* Mobile Application (Flutter / React Native)
* AI Rental Price Prediction
* Fraud Detection System
* Video Property Tours
* Multi-Language Support
* Smart Property Verification
* AI Voice Assistant

---

# 👨‍💻 Developer

**Vaibhav Singh**

Built from a real relocation experience and designed to solve accommodation challenges faced by millions of students, freshers, interns, and professionals across India.

*"Helping people find the right home before they arrive in a new city."*
