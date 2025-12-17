# TripTrail Backend API

Node.js Express backend for the TripTrail application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
```

3. Start the development server:
```bash
npm run dev
```

Or start in production mode:
```bash
npm start
```

## Project Structure

```
backend/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Custom middleware
├── models/         # Data models
├── routes/         # API routes
├── .env           # Environment variables (not in git)
├── .env.example   # Example environment variables
├── .gitignore     # Git ignore file
├── package.json   # Dependencies and scripts
└── server.js      # Main application entry point
```

## API Endpoints

- `GET /` - Welcome message
- `GET /api/health` - Health check endpoint

## Development

The server runs on `http://localhost:5000` by default.

Use `npm run dev` to start the server with nodemon for auto-reloading during development.
