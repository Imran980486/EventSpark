# 🚀 EventSpark Deployment Guide

A comprehensive guide for deploying the EventSpark event management platform to production environments.

## 📋 Table of Contents

- [Architecture Overview](#-architecture-overview)
- [Prerequisites](#-prerequisites)
- [Backend Deployment (Render)](#-backend-deployment-render)
- [Frontend Deployment (Vercel)](#-frontend-deployment-vercel)
- [Database Setup (MongoDB Atlas)](#-database-setup-mongodb-atlas)
- [Environment Configuration](#-environment-configuration)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Monitoring & Health Checks](#-monitoring--health-checks)
- [Troubleshooting](#-troubleshooting)

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (Vercel)      │◄──►│   (Render)      │◄──►│  (MongoDB Atlas)│
│                 │    │                 │    │                 │
│ • React App     │    │ • Express.js    │    │ • User Data     │
│ • Tailwind CSS  │    │ • JWT Auth      │    │ • Events        │
│ • API Calls     │    │ • File Upload   │    │ • Bookings      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## ✅ Prerequisites

Before deploying, ensure you have:

- **GitHub Account** with repository access
- **Render Account** for backend hosting
- **Vercel Account** for frontend hosting
- **MongoDB Atlas Account** for database
- **AWS Account** (optional, for S3 file storage)
- **Email Service** (Gmail or SendGrid)

## 🔧 Backend Deployment (Render)

### Step 1: Prepare Backend for Deployment

1. **Ensure your backend is ready**:
   ```bash
   cd Backend
   npm install
   npm test  # Run tests to ensure everything works
   ```

2. **Check your `render.yaml`**:
   ```yaml
   services:
     - type: web
       name: eventspark-backend
       env: docker
       plan: free
       autoDeploy: true
       healthCheckPath: /api/health
   ```

### Step 2: Deploy to Render

1. **Create Render Account**:
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Sign up with your GitHub account

2. **Create New Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository containing EventSpark

3. **Configure the Service**:
   ```
   Name: eventspark-backend
   Environment: Docker
   Region: Choose closest to your users
   Branch: main (or your production branch)
   Root Directory: Backend
   Build Command: (leave empty, uses Dockerfile)
   Start Command: (leave empty, uses Dockerfile)
   ```

4. **Set Environment Variables**:
   ```
   NODE_ENV=production
   MONGODB_URI=your-mongodb-atlas-connection-string
   JWT_SECRET=your-super-secure-jwt-secret
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   AWS_ACCESS_KEY_ID=your-aws-access-key (optional)
   AWS_SECRET_ACCESS_KEY=your-aws-secret-key (optional)
   AWS_S3_BUCKET=your-s3-bucket-name (optional)
   ```

5. **Deploy**:
   - Click "Create Web Service"
   - Render will automatically build and deploy your backend
   - Wait for the build to complete (usually 5-10 minutes)

### Step 3: Verify Backend Deployment

1. **Check Health Endpoint**:
   ```bash
   curl https://your-app-name.onrender.com/api/health
   ```
   Should return: `"EventSpark Auth Backend is running!"`

2. **Test API Endpoints**:
   ```bash
   # Test registration
   curl -X POST https://your-app-name.onrender.com/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","email":"test@example.com","password":"password123","phoneNumber":"+1234567890","role":"user"}'
   ```

## 🎨 Frontend Deployment (Vercel)

### Step 1: Prepare Frontend for Deployment

1. **Ensure your frontend is ready**:
   ```bash
   cd Frontend
   npm install
   npm run build  # Test the build process
   ```

2. **Check your environment variables**:
   Create a `.env.production` file:
   ```env
   REACT_APP_API_URL=https://your-backend-url.onrender.com
   ```

### Step 2: Deploy to Vercel

1. **Create Vercel Account**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Sign up with your GitHub account

2. **Import Project**:
   - Click "New Project"
   - Import your GitHub repository
   - Select the repository containing EventSpark

3. **Configure Build Settings**:
   ```
   Framework Preset: Create React App
   Root Directory: Frontend
   Build Command: npm run build
   Output Directory: build
   Install Command: npm install
   ```

4. **Set Environment Variables**:
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com
   ```

5. **Deploy**:
   - Click "Deploy"
   - Vercel will automatically build and deploy your frontend
   - Wait for the build to complete (usually 3-5 minutes)

### Step 3: Verify Frontend Deployment

1. **Check the deployed URL**:
   - Your app will be available at `https://your-app-name.vercel.app`

2. **Test the application**:
   - Navigate to the deployed URL
   - Test registration, login, and event creation
   - Verify all features work correctly

## 🗄️ Database Setup (MongoDB Atlas)

### Step 1: Create MongoDB Atlas Cluster

1. **Sign up for MongoDB Atlas**:
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a free account

2. **Create a Cluster**:
   - Choose "Shared" → "M0 Free"
   - Select your preferred cloud provider and region
   - Click "Create"

3. **Configure Database Access**:
   - Go to "Database Access"
   - Create a new database user
   - Set username and password
   - Grant "Read and write to any database" permissions

4. **Configure Network Access**:
   - Go to "Network Access"
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (0.0.0.0/0)

### Step 2: Get Connection String

1. **Get your connection string**:
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string

2. **Format the connection string**:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/eventspark?retryWrites=true&w=majority
   ```

3. **Add to environment variables**:
   - Use this connection string in your Render environment variables as `MONGODB_URI`

## ⚙️ Environment Configuration

### Backend Environment Variables (Render)

```env
# Server Configuration
NODE_ENV=production
PORT=8080

# Database Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eventspark?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-at-least-32-characters-long

# Email Configuration (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# AWS S3 Configuration (Optional)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_S3_BUCKET=your-s3-bucket-name
```

### Frontend Environment Variables (Vercel)

```env
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

### Generate Secure JWT Secret

```bash
# Run this in your backend directory
node scripts/generateSecret.js
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflows

The project includes automated CI/CD workflows:

1. **Backend Development** (`.github/workflows/backend-dev.yml`):
   - Triggers on push to `dev` branch
   - Runs tests and builds backend
   - Deploys to development environment

2. **Backend Production** (`.github/workflows/backend-prod.yml`):
   - Triggers on push to `main` branch
   - Runs tests and builds backend
   - Deploys to production environment

3. **Frontend Development** (`.github/workflows/frontend-dev.yml`):
   - Triggers on push to `dev` branch
   - Runs tests and builds frontend
   - Deploys to development environment

4. **Frontend Production** (`.github/workflows/frontend-prod.yml`):
   - Triggers on push to `main` branch
   - Runs tests and builds frontend
   - Deploys to production environment

### Workflow Process

```mermaid
graph LR
    A[Push to GitHub] --> B[GitHub Actions]
    B --> C[Run Tests]
    C --> D[Build Application]
    D --> E[Deploy to Platform]
    E --> F[Health Check]
```

## 📊 Monitoring & Health Checks

### Backend Health Check

- **Endpoint**: `/api/health`
- **Expected Response**: `"EventSpark Auth Backend is running!"`
- **Frequency**: Every 30 seconds (Render)
- **Timeout**: 3 seconds

### Frontend Health Check

- **Endpoint**: Root path `/`
- **Expected Response**: React application loads
- **Frequency**: Every deployment (Vercel)

### Monitoring Tools

1. **Render Dashboard**:
   - View logs and metrics
   - Monitor resource usage
   - Check deployment status

2. **Vercel Dashboard**:
   - View deployment history
   - Monitor performance
   - Check function logs

3. **MongoDB Atlas**:
   - Monitor database performance
   - View connection metrics
   - Check storage usage

## 🔧 Troubleshooting

### Common Issues

#### 1. Backend Won't Start

**Symptoms**: Build fails or service won't start

**Solutions**:
```bash
# Check logs in Render dashboard
# Verify environment variables are set correctly
# Ensure MongoDB connection string is valid
# Check if all dependencies are in package.json
```

#### 2. Frontend Build Fails

**Symptoms**: Vercel build fails

**Solutions**:
```bash
# Check if REACT_APP_API_URL is set correctly
# Verify all dependencies are in package.json
# Check for TypeScript errors
# Ensure build command is correct
```

#### 3. Database Connection Issues

**Symptoms**: Backend can't connect to MongoDB

**Solutions**:
```bash
# Verify MongoDB Atlas cluster is running
# Check network access settings
# Ensure connection string is correct
# Verify database user credentials
```

#### 4. CORS Errors

**Symptoms**: Frontend can't communicate with backend

**Solutions**:
```bash
# Check CORS configuration in backend
# Verify frontend URL is in allowed origins
# Ensure environment variables are set correctly
```

### Debugging Steps

1. **Check Logs**:
   - Render: Go to your service dashboard → "Logs"
   - Vercel: Go to your project → "Functions" → "Logs"

2. **Test Locally**:
   ```bash
   # Backend
   cd Backend
   npm install
   npm start

   # Frontend
   cd Frontend
   npm install
   npm start
   ```

3. **Verify Environment Variables**:
   - Check all required variables are set
   - Ensure no typos in variable names
   - Verify sensitive data is correct

4. **Test API Endpoints**:
   ```bash
   # Test health endpoint
   curl https://your-backend-url.onrender.com/api/health

   # Test registration
   curl -X POST https://your-backend-url.onrender.com/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","email":"test@example.com","password":"password123","phoneNumber":"+1234567890","role":"user"}'
   ```

## 🚀 Production Checklist

Before going live, ensure:

- [ ] **Backend deployed** and health check passes
- [ ] **Frontend deployed** and loads correctly
- [ ] **Database connected** and accessible
- [ ] **Environment variables** configured correctly
- [ ] **Email service** working (test registration)
- [ ] **File upload** working (if using S3)
- [ ] **All tests passing** in CI/CD pipeline
- [ ] **Security measures** in place (HTTPS, CORS, etc.)
- [ ] **Monitoring** set up and working
- [ ] **Backup strategy** for database
- [ ] **Documentation** updated with production URLs

## 📞 Support

If you encounter issues:

1. **Check the logs** in Render/Vercel dashboards
2. **Review this documentation** for common solutions
3. **Test locally** to isolate the issue
4. **Create an issue** on GitHub with detailed information
5. **Contact support** with specific error messages

## 🔄 Updates & Maintenance

### Regular Maintenance Tasks

1. **Update Dependencies**:
   ```bash
   # Backend
   cd Backend && npm update

   # Frontend
   cd Frontend && npm update
   ```

2. **Monitor Performance**:
   - Check Render/Vercel analytics
   - Monitor database performance
   - Review error logs

3. **Security Updates**:
   - Keep dependencies updated
   - Rotate JWT secrets periodically
   - Monitor for security vulnerabilities

### Deployment Updates

When updating the application:

1. **Test locally** first
2. **Push to dev branch** for testing
3. **Merge to main** for production deployment
4. **Monitor deployment** and health checks
5. **Verify functionality** after deployment

---

**🎉 Congratulations! Your EventSpark platform is now deployed and ready to use!**

For additional help or questions, please refer to the main [README.md](README.md) or create an issue on GitHub.
