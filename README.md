# EventSpark - Event Management Platform

A comprehensive full-stack event management platform that enables users to create, discover, and book events with advanced features like dynamic pricing, QR code tickets, and role-based access control.

![EventSpark Logo](https://img.shields.io/badge/EventSpark-Platform-blue?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb)

## Live Demo

- **Frontend**: [EventSpark Production](https://event-spark-prod.vercel.app)
- **Backend API**: [EventSpark API](https://eventspark-backend.onrender.com)

## Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

## Features

### Event Management
- **Create & Manage Events** with rich details and image uploads
- **Dynamic Pricing** based on seat availability and demand
- **Real-time Seat Management** with availability tracking
- **Event Approval Workflow** for organizers and admins
- **Calendar Integration** for event scheduling

### User Roles & Access
- **Attendees**: Browse events, book tickets, manage bookings
- **Organizers**: Create events, manage sales, view analytics
- **Administrators**: Approve events, manage users, system oversight

### Booking & Payment
- **Seat Selection** with visual interface
- **Multiple Payment Methods** support
- **QR Code Tickets** for secure entry
- **Booking Management** with cancellation options
- **Bulk Booking** for multiple seats

### Security & Authentication
- **JWT-based Authentication** with secure token management
- **Email Verification** with OTP system
- **Password Reset** functionality
- **Role-based Access Control** (RBAC)
- **Profile Management** with image uploads

### Analytics & Reporting
- **Revenue Tracking** for organizers
- **Event Analytics** with detailed metrics
- **User Management** for administrators
- **Export Reports** in Excel format
- **Real-time Dashboard** updates

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + bcrypt
- **Email**: Nodemailer with OTP
- **File Storage**: AWS S3
- **Testing**: Jest + Supertest
- **Security**: Helmet.js, CORS, Morgan

### Frontend
- **Framework**: React 18 with React Router
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **UI Components**: React Modal, Toastify
- **QR Codes**: React QR Code
- **Date Handling**: React DatePicker, Calendar
- **Testing**: Jest + React Testing Library

### DevOps & Deployment
- **CI/CD**: GitHub Actions
- **Backend Hosting**: Render
- **Frontend Hosting**: Vercel
- **Database**: MongoDB Atlas
- **Containerization**: Docker

## Project Structure

```
EventSpark/
├── Backend/                    # Express.js Backend
│   ├── middleware/             # Authentication middleware
│   ├── models/                 # MongoDB schemas
│   │   ├── User.js
│   │   ├── Events.js
│   │   └── Booking.js
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── healthRoutes.js
│   ├── services/               # Business logic
│   │   ├── authService.js
│   │   ├── emailService.js
│   │   └── eventServices.js
│   ├── scripts/                # Utility scripts
│   ├── tests/                  # Unit tests
│   ├── server.js               # Main server file
│   ├── Dockerfile              # Container configuration
│   └── render.yaml             # Render deployment config
├── Frontend/                   # React Frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── UserDashboard.js
│   │   │   ├── OrganizerPanel.js
│   │   │   ├── AdminDashboard.js
│   │   │   └── ...
│   │   ├── pages/              # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── EventDetails.jsx
│   │   │   └── ...
│   │   ├── api/                # API client functions
│   │   ├── styles/             # CSS styles
│   │   └── App.jsx             # Main app component
│   ├── public/                 # Static assets
│   └── package.json
├── .github/                    # GitHub Actions workflows
│   └── workflows/
├── README.md                   # This file
└── DEPLOYMENT.md              # Deployment guide
```

## Getting Started

### Prerequisites

- **Node.js** 18 or higher
- **npm** or **yarn**
- **MongoDB** (local or Atlas)
- **Git**

### Local Development Setup

#### 1. Clone the Repository

```bash
git clone https://github.com/Imran980486/EventSpark.git
cd eventspark
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd Backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Configure your .env file with:
# - MongoDB connection string
# - JWT secret
# - Email configuration
# - AWS S3 credentials (optional)

# Start development server
npm run dev
```

The backend will be available at `http://localhost:8080`

#### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd Frontend

# Install dependencies
npm install

# Create environment file
echo "REACT_APP_API_URL=http://localhost:8080" > .env

# Start development server
npm start
```

The frontend will be available at `http://localhost:3000`

### Environment Variables

#### Backend (.env)
```env
# Server Configuration
PORT=8080

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/eventspark-dev

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here

# Email Configuration (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# AWS S3 (Optional)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8080
```

## API Documentation

### Interactive API Documentation

EventSpark includes comprehensive **Swagger UI** documentation that provides:

- **Interactive API Explorer**: Test endpoints directly from the browser
- **Request/Response Examples**: See exactly what data to send and receive
- **Authentication**: Built-in JWT token support for testing protected endpoints
- **Schema Definitions**: Complete data models for all entities
- **Error Responses**: Detailed error codes and messages

#### Accessing the API Documentation

**Development:**
```
http://localhost:8080/api-docs
```

**Production:**
```
https://eventspark-backend.onrender.com/api-docs
```

#### Features of the Swagger Documentation

1. **Authentication Support**
   - Click the "Authorize" button to add your JWT token
   - Test protected endpoints with real authentication
   - Token persists across requests

2. **Interactive Testing**
   - Try out any endpoint directly from the browser
   - See real-time responses
   - Validate request/response schemas

3. **Complete Coverage**
   - All authentication endpoints
   - Event management APIs
   - Booking and payment endpoints
   - Health check endpoints

4. **Schema Definitions**
   - User model with all fields
   - Event model with pricing and status
   - Booking model with QR codes
   - Error response formats

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register new user |
| `POST` | `/api/auth/signin` | User login |
| `POST` | `/api/auth/forgot-password` | Request password reset |
| `POST` | `/api/auth/reset-password` | Reset password with OTP |
| `GET` | `/api/auth/profile` | Get user profile |
| `PATCH` | `/api/auth/profile` | Update user profile |

### Event Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/events` | List all events |
| `POST` | `/api/events` | Create new event |
| `GET` | `/api/events/:id` | Get event details |
| `PUT` | `/api/events/:id` | Update event |
| `DELETE` | `/api/events/:id` | Delete event |
| `GET` | `/api/events/organizer/:id` | Get organizer events |

### Booking Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/bookings/create` | Create booking |
| `GET` | `/api/bookings/my` | Get user bookings |
| `POST` | `/api/bookings/:id/payment` | Process payment |
| `GET` | `/api/bookings/event/:id/seats` | Get available seats |

### Example API Usage

#### Register a new user
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phoneNumber": "+1234567890",
    "role": "user"
  }'
```

#### Create an event
```bash
curl -X POST http://localhost:8080/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tech Conference 2024",
    "description": "Annual technology conference",
    "date": "2024-12-15",
    "time": "09:00",
    "venue": "Convention Center",
    "category": "Technology",
    "totalSeats": 100,
    "ticketPrice": 50
  }'
```

## Testing

### Backend Tests
```bash
cd Backend
npm test
```

### Frontend Tests
```bash
cd Frontend
npm test
```

### Run All Tests
```bash
# Backend tests
cd Backend && npm test

# Frontend tests
cd Frontend && npm test
```

## Deployment

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

### Quick Deployment

1. **Backend (Render)**
   - Connect GitHub repository to Render
   - Set environment variables
   - Deploy automatically on push to main

2. **Frontend (Vercel)**
   - Import project to Vercel
   - Configure build settings
   - Set environment variables
   - Deploy automatically

### Environment Variables for Production

#### Backend (Render)
```env
NODE_ENV=production
MONGODB_URI=your-mongodb-atlas-uri
JWT_SECRET=your-production-jwt-secret
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
AWS_ACCESS_KEY_ID=KEY_ID
AWS_SECRET_ACCESS_KEY=AceesKey
AWS_REGION=Region
AWS_S3_BUCKET=bucketDetail

```

#### Frontend (Vercel)
```env
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting


## Acknowledgments

- **React Team** for the amazing frontend framework
- **Express.js Team** for the robust backend framework
- **MongoDB Team** for the flexible database
- **Tailwind CSS** for the beautiful styling system
- **All Contributors** who helped make this project better - Hasib Zaman, Shray Moza, Imran Khalid Khan, Abhay Lohani, Mency Maheshkumar Christian

## Support

If you have any questions or need help:

- **Issues**: [GitHub Issues](https://github.com/Imran980486/eventspark/issues)
- **Email**: science332@gmail.com
- **Documentation**: [EventSpark Docs](https://eventspark-backend.onrender.com/api-docs)

---

<div align="center">

**Made with ❤️ by the EventSpark Team**
Thank You
[![GitHub stars](https://img.shields.io/github/stars/Imran980486/eventspark?style=social)](https://github.com/Imran980486/eventspark)
[![GitHub forks](https://img.shields.io/github/forks/Imran980486/eventspark?style=social)](https://github.com/Imran980486/eventspark)
[![GitHub issues](https://img.shields.io/github/issues/Imran980486/eventspark)](https://github.com/Imran980486/eventspark/issues)

</div>
