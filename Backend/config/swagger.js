const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'EventSpark API',
      version: '1.0.0',
      description: 'A comprehensive API for the EventSpark event management platform',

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
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID'
            },
            name: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john@example.com'
            },
            phoneNumber: {
              type: 'string',
              description: 'User phone number',
              example: '+1234567890'
            },
            role: {
              type: 'string',
              enum: ['user', 'organizer', 'admin'],
              description: 'User role in the system'
            },
            isEmailVerified: {
              type: 'boolean',
              description: 'Email verification status'
            },
            profilePic: {
              type: 'string',
              description: 'URL to user profile picture'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp'
            }
          }
        },
        Event: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Event ID'
            },
            name: {
              type: 'string',
              description: 'Event name',
              example: 'Tech Conference 2024'
            },
            description: {
              type: 'string',
              description: 'Event description',
              example: 'Annual technology conference featuring industry leaders'
            },
            date: {
              type: 'string',
              format: 'date',
              description: 'Event date (YYYY-MM-DD)',
              example: '2024-12-15'
            },
            time: {
              type: 'string',
              description: 'Event time (HH:MM)',
              example: '09:00'
            },
            venue: {
              type: 'string',
              description: 'Event venue',
              example: 'Convention Center'
            },
            category: {
              type: 'string',
              description: 'Event category',
              example: 'Technology'
            },
            totalSeats: {
              type: 'number',
              description: 'Total available seats',
              example: 100
            },
            soldTickets: {
              type: 'number',
              description: 'Number of tickets sold',
              example: 25
            },
            ticketPrice: {
              type: 'number',
              description: 'Ticket price',
              example: 50.00
            },
            revenue: {
              type: 'number',
              description: 'Total revenue generated',
              example: 1250.00
            },
            imageUrl: {
              type: 'string',
              description: 'URL to event image'
            },
            status: {
              type: 'string',
              enum: ['pending', 'approved', 'rejected', 'cancelled'],
              description: 'Event approval status'
            },
            createdBy: {
              type: 'string',
              description: 'ID of the user who created the event'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Event creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Event last update timestamp'
            }
          }
        },
        Booking: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Booking ID'
            },
            eventId: {
              type: 'string',
              description: 'ID of the booked event'
            },
            userId: {
              type: 'string',
              description: 'ID of the user who made the booking'
            },
            seatNumber: {
              type: 'string',
              description: 'Selected seat number',
              example: 'A1'
            },
            ticketPrice: {
              type: 'number',
              description: 'Price paid for the ticket',
              example: 50.00
            },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'completed', 'failed', 'cancelled'],
              description: 'Payment status'
            },
            qrCode: {
              type: 'string',
              description: 'QR code for ticket validation'
            },
            status: {
              type: 'string',
              enum: ['active', 'cancelled', 'refunded'],
              description: 'Booking status'
            },
            bookingDate: {
              type: 'string',
              format: 'date-time',
              description: 'Booking creation timestamp'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message',
              example: 'User not found'
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    description: 'Field name with error'
                  },
                  message: {
                    type: 'string',
                    description: 'Validation error message'
                  }
                }
              }
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              description: 'Success message',
              example: 'Operation completed successfully'
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints'
      },
      {
        name: 'Events',
        description: 'Event management endpoints'
      },
      {
        name: 'Bookings',
        description: 'Booking and ticket management endpoints'
      },
      {
        name: 'Health',
        description: 'System health check endpoints'
      }
    ]
  },
  apis: [
    './routes/*.js',
    './models/*.js',
    './server.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = specs; 