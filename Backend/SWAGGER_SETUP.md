# 🚀 EventSpark Swagger UI Integration

This document explains the Swagger UI integration in the EventSpark backend API.

## 📋 Overview

EventSpark uses **Swagger UI** to provide interactive API documentation that allows developers to:

- **Explore APIs** visually in the browser
- **Test endpoints** directly from the documentation
- **Understand data models** with complete schema definitions
- **Authenticate requests** using JWT tokens
- **Validate requests/responses** against defined schemas

## 🛠️ Setup

### Dependencies

The following packages are required for Swagger UI:

```json
{
  "swagger-jsdoc": "^6.2.8",
  "swagger-ui-express": "^5.0.0"
}
```

### Configuration

The Swagger configuration is located in `config/swagger.js` and includes:

- **OpenAPI 3.0.0** specification
- **Complete schema definitions** for all models
- **Security schemes** for JWT authentication
- **Server configurations** for dev/prod environments
- **Tag organization** for different API categories

## 📁 File Structure

```
Backend/
├── config/
│   └── swagger.js          # Swagger configuration
├── routes/
│   ├── authRoutes.js       # Authentication endpoints with JSDoc
│   ├── eventRoutes.js      # Event endpoints with JSDoc
│   ├── bookingRoutes.js    # Booking endpoints with JSDoc
│   └── healthRoutes.js     # Health check with JSDoc
├── server.js               # Swagger UI middleware setup
└── SWAGGER_SETUP.md       # This documentation
```

## 🔧 Configuration Details

### Main Configuration (`config/swagger.js`)

```javascript
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'EventSpark API',
      version: '1.0.0',
      description: 'A comprehensive API for the EventSpark event management platform',
      contact: {
        name: 'EventSpark Team',
        url: 'https://github.com/Imran980486/EventSpark'
      }
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production' 
          ? 'https://eventspark-backend.onrender.com' 
          : 'http://localhost:8080',
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        // not necessary for now
      }
    }
  },
  apis: ['./routes/*.js', './models/*.js', './server.js']
};
```

### Server Integration (`server.js`)

```javascript
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./config/swagger');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "EventSpark API Documentation",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    showRequestHeaders: true,
    showCommonExtensions: true,
    docExpansion: 'none',
    defaultModelsExpandDepth: 2,
    defaultModelExpandDepth: 2
  }
}));
```

## 📚 API Documentation Structure

### Authentication Endpoints

All authentication endpoints are documented with:

- **Request body schemas** with validation rules
- **Response schemas** with success/error examples
- **Security requirements** for protected endpoints
- **Error responses** with detailed messages

#### Example: User Registration

```javascript
/**
 * @swagger
 * /api/auth/signup:
 *   post:
 *     summary: Register a new user
 *     description: Create a new user account with email verification
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - phoneNumber
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john@example.com"
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: "password123"
 *               phoneNumber:
 *                 type: string
 *                 pattern: "^\\+?[\\d\\s-()]+$"
 *                 example: "+1234567890"
 *               role:
 *                 type: string
 *                 enum: [user, admin, organizer]
 *                 example: "user"
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "User registered successfully. Please verify your email with the OTP sent."
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *                     token:
 *                       type: string
 *                       example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       400:
 *         description: Validation error or user already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
```

### Event Management Endpoints

Event endpoints include:

- **CRUD operations** with complete documentation
- **File upload** support for event images
- **Status management** (pending, approved, rejected, cancelled)
- **Organizer-specific** endpoints

### Booking Endpoints

Booking documentation covers:

- **Seat selection** and reservation
- **Payment processing** with multiple methods
- **QR code generation** for tickets
- **Bulk operations** for multiple bookings

## 🔐 Security Features

### JWT Authentication

The Swagger UI includes built-in JWT authentication:

1. **Authorize Button**: Click to add your JWT token
2. **Token Persistence**: Token is saved across requests
3. **Protected Endpoints**: Automatically include Authorization header
4. **Token Validation**: Test with real authentication

### Security Schemes

```javascript
components: {
  securitySchemes: {
    bearerAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'JWT token for authentication'
    }
  }
}
```

## 📊 Data Models

### User Schema

```javascript
User: {
  type: 'object',
  properties: {
    _id: { type: 'string', description: 'User ID' },
    name: { type: 'string', example: 'John Doe' },
    email: { type: 'string', format: 'email', example: 'john@example.com' },
    phoneNumber: { type: 'string', example: '+1234567890' },
    role: { type: 'string', enum: ['user', 'admin', 'organizer'] },
    isEmailVerified: { type: 'boolean' },
    profilePic: { type: 'string' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' }
  }
}
```

### Event Schema

```javascript
Event: {
  type: 'object',
  properties: {
    _id: { type: 'string', description: 'Event ID' },
    name: { type: 'string', example: 'Tech Conference 2024' },
    description: { type: 'string', example: 'Annual technology conference' },
    date: { type: 'string', format: 'date', example: '2024-12-15' },
    time: { type: 'string', example: '09:00' },
    venue: { type: 'string', example: 'Convention Center' },
    category: { type: 'string', example: 'Technology' },
    totalSeats: { type: 'number', example: 100 },
    soldTickets: { type: 'number', example: 25 },
    ticketPrice: { type: 'number', example: 50.00 },
    revenue: { type: 'number', example: 1250.00 },
    imageUrl: { type: 'string' },
    status: { type: 'string', enum: ['pending', 'approved', 'rejected', 'cancelled'] },
    createdBy: { type: 'string', description: 'ID of the user who created the event' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' }
  }
}
```

### Booking Schema

```javascript
Booking: {
  type: 'object',
  properties: {
    _id: { type: 'string', description: 'Booking ID' },
    eventId: { type: 'string', description: 'ID of the booked event' },
    userId: { type: 'string', description: 'ID of the user who made the booking' },
    seatNumber: { type: 'string', example: 'A1' },
    ticketPrice: { type: 'number', example: 50.00 },
    paymentStatus: { type: 'string', enum: ['pending', 'completed', 'failed', 'cancelled'] },
    qrCode: { type: 'string', description: 'QR code for ticket validation' },
    status: { type: 'string', enum: ['active', 'cancelled', 'refunded'] },
    bookingDate: { type: 'string', format: 'date-time' }
  }
}
```

## 🚀 Usage

### Accessing the Documentation

**Development:**
```
http://localhost:8080/api-docs
```

**Production:**
```
https://eventspark-backend.onrender.com/api-docs
```

### Testing Endpoints

1. **Navigate** to the Swagger UI
2. **Expand** the endpoint you want to test
3. **Click** "Try it out"
4. **Fill** in the required parameters
5. **Click** "Execute" to see the response

### Authentication

1. **Click** the "Authorize" button
2. **Enter** your JWT token (without "Bearer " prefix)
3. **Click** "Authorize"
4. **Test** protected endpoints

## 🔧 Customization

### UI Customization

```javascript
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "EventSpark API Documentation",
  customfavIcon: "/favicon.ico",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    showRequestHeaders: true,
    showCommonExtensions: true,
    docExpansion: 'none',
    defaultModelsExpandDepth: 2,
    defaultModelExpandDepth: 2
  }
}));
```

### Adding New Endpoints

1. **Add JSDoc comments** above your route handlers
2. **Follow the OpenAPI 3.0.0** specification
3. **Include all required fields** (summary, description, tags, etc.)
4. **Define request/response schemas** for validation
5. **Add security requirements** for protected endpoints

### Example Template

```javascript
/**
 * @swagger
 * /api/your-endpoint:
 *   method:
 *     summary: Brief description
 *     description: Detailed description
 *     tags: [Category]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path/query/header
 *         name: parameterName
 *         required: true
 *         schema:
 *           type: string
 *         description: Parameter description
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fieldName:
 *                 type: string
 *                 example: "example value"
 *     responses:
 *       200:
 *         description: Success response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Error response
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
```

## 🧪 Testing

### Automated Tests

Run the Swagger tests:

```bash
npm test test-swagger.js
```

### Manual Testing

1. **Start the server**: `npm start`
2. **Open browser**: Navigate to `http://localhost:8080/api-docs`
3. **Test endpoints**: Try out various endpoints
4. **Verify responses**: Check that responses match schemas

## 🔍 Troubleshooting

### Common Issues

1. **Swagger UI not loading**
   - Check if dependencies are installed
   - Verify server is running
   - Check browser console for errors

2. **JSDoc comments not appearing**
   - Ensure comments are properly formatted
   - Check file paths in swagger config
   - Restart the server

3. **Authentication not working**
   - Verify JWT token format
   - Check if token is valid
   - Ensure Authorization header is included

4. **Schema validation errors**
   - Check OpenAPI 3.0.0 syntax
   - Verify schema references
   - Test with valid data

### Debug Tips

- **Check server logs** for errors
- **Use browser dev tools** to inspect requests
- **Validate OpenAPI spec** using online tools
- **Test endpoints individually** to isolate issues

## 📈 Benefits

### For Developers

- **Interactive testing** without external tools
- **Complete API reference** in one place
- **Real-time validation** of requests/responses
- **Authentication testing** with JWT tokens

### For API Consumers

- **Clear documentation** of all endpoints
- **Example requests/responses** for guidance
- **Schema definitions** for data validation
- **Error handling** documentation

### For Maintenance

- **Auto-generated documentation** from code
- **Version control** of API changes
- **Consistent formatting** across all endpoints
- **Easy updates** when adding new features

---

**🎉 Your EventSpark API now has comprehensive, interactive documentation!**

For more information, see the main [README.md](../README.md) or contact the development team. 