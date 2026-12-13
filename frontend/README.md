# Event Ticket Booking System – Frontend

A React-based frontend for the Event Ticket Booking System. Users can register, log in, browse events, book tickets, view their bookings, and cancel eligible bookings. Administrators can create, update, and delete events and add seats.

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- Axios
- Tailwind CSS
- Vitest
- React Testing Library

## Prerequisites

- Node.js and npm
- Backend server running locally
- PostgreSQL database configured through the backend

## Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```
cp .env.example .env
The frontend uses `http://localhost:5000/api` as its backend API base URL. Ensure the backend is running on port 5000.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Run TypeScript checks and create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run tests in watch mode |
| `npm run test:run` | Run all tests once |

## Application Features

### Authentication
- User registration and login
- JWT-based authentication
- Protected application routes

### Events
- Browse upcoming events
- View event details, availability, and ticket prices

### Bookings
- Book available tickets
- View personal booking history
- Cancel eligible bookings

### Administration
- Create events
- Update event details
- Delete events
- Add seats to existing events

## Testing

Run the complete frontend test suite:

```bash
npm run test:run
```

Run linting and production build checks:

```bash
npm run lint
npm run build
```