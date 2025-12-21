# VinCommerce

A modern, full-featured e-commerce platform built with React, TypeScript, and tRPC. Features a complete shopping experience with user authentication, product management, cart functionality, wishlist, checkout, payment integration, and a powerful admin dashboard.

## Features

### Customer Features
- 🛍️ **Product Browsing**: Browse products by category with advanced filtering and search
- 🛒 **Shopping Cart**: Add/remove items, update quantities, and manage cart
- ❤️ **Wishlist**: Save favorite products for later
- 👤 **User Authentication**: Secure signup/login with session management
- 📦 **Order Management**: Track orders and view order history
- 💳 **Checkout & Payment**: Seamless checkout process with Stripe integration
- 📱 **Responsive Design**: Fully responsive UI that works on all devices
- 🎨 **Modern UI**: Built with shadcn/ui components and Tailwind CSS

### Admin Features
- 📊 **Analytics Dashboard**: View sales statistics and top-performing products
- 📦 **Product Management**: Add, edit, and delete products with image support
- 🛍️ **Order Management**: View all orders, update order status, and track fulfillment
- 📈 **Real-time Data**: Analytics based on actual sales data from the database

## Prerequisites

- Node.js (v18 or higher)
- npm
- Docker & Docker Compose

## Getting Started

### Quick Setup (Recommended)

```bash
git clone https://github.com/exo-shinigami/VinCommerce
cd VinCommerce
cp .env.example .env
npm run setup
npm run seed  # Optional: add sample data
npm run dev
```

The application will be available at `http://localhost:3000`

### Manual Setup

If you prefer to set up step by step:

#### 1. Clone the repository

```bash
git clone https://github.com/exo-shinigami/VinCommerce
cd VinCommerce
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` if you need to change any default values.

#### 4. Start the database

```bash
npm run db:start
```

This will start a MySQL database in a Docker container.

#### 5. Run database migrations

```bash
npm run db:push
```

#### 6. (Optional) Seed the database

```bash
npm run seed
```

#### 7. Start the development server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Database Management

```bash
# Start the database
npm run db:start

# Stop the database
npm run db:stop

# Reset database (removes all data)
npm run db:reset

# View database logs
npm run db:logs

# Open Drizzle Studio (database GUI)
npm run db:studio
```

## Admin Access

To access the admin dashboard at `/admin`, you need an account with admin privileges.

### Creating an Admin User

1. First, create a regular account through the signup page
2. Connect to the MySQL database:
   ```bash
   docker exec -it vincommerce-mysql mysql -uuser -ppassword vincommerce
   ```
3. Promote your account to admin:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
   exit;
   ```
4. Log out and log back in to access the admin dashboard at `/admin`

### Admin Dashboard Features

- **Products Tab**: Add, edit, and delete products with image management
- **Orders Tab**: View all orders, update order status, filter by status
- **Analytics Tab**: View top-selling products based on real sales data

## Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Accessible component library
- **Wouter** - Lightweight routing
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Backend
- **tRPC** - End-to-end typesafe APIs
- **Express** - HTTP server
- **Drizzle ORM** - Type-safe database access
- **MySQL 8.0** - Database
- **Stripe** - Payment processing (optional)

### Development Tools
- **Docker** - Database containerization
- **Drizzle Kit** - Database migrations
- **Vitest** - Testing framework

## Project Structure

```
VinCommerce/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components (Home, Cart, Checkout, etc.)
│   │   ├── contexts/      # React Context providers
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utility libraries (tRPC, utils)
│   │   └── utils/         # Helper functions and sample data
│   └── public/            # Static assets
├── server/                # Backend tRPC server
│   ├── _core/            # Core server functionality
│   ├── routers/          # tRPC route handlers
│   ├── db.ts             # Database queries
│   ├── seed.ts           # Database seeding script
│   └── stripe.ts         # Payment integration
├── drizzle/              # Database schema and migrations
│   ├── schema.ts         # Database schema definitions
│   └── migrations/       # SQL migration files
├── shared/               # Shared types and utilities
└── docker-compose.yml    # Database container configuration
```

## Available Scripts

### Development
- `npm run setup` - Complete project setup (install, start DB, run migrations)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run check` - Type check without emitting files
- `npm run test` - Run tests

### Database
- `npm run db:start` - Start MySQL container
- `npm run db:stop` - Stop MySQL container
- `npm run db:reset` - Reset database (removes all data)
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio (database GUI)
- `npm run db:logs` - View database logs
- `npm run seed` - Seed database with sample data

## Development Notes

### Database
- The MySQL database runs in a Docker container named `vincommerce-mysql`
- Default credentials: `user:password`
- Database name: `vincommerce`
- Port: `3306`

### Environment Variables
The `.env` file is required for the application to run. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` - MySQL connection string (default: `mysql://user:password@localhost:3306/vincommerce`)

Optional variables:
- `STRIPE_SECRET_KEY` - For payment processing
- `STRIPE_PUBLISHABLE_KEY` - For payment processing

### Development Server
The dev server runs on `http://localhost:3000` by default.

### First-Time Setup
1. Make sure Docker is running
2. Run `npm run setup` to install dependencies, start the database, and run migrations
3. Run `npm run seed` to populate the database with sample products
4. Create an account and promote it to admin (see Admin Access section)

## Troubleshooting

### Database Connection Issues
If you can't connect to the database:
```bash
# Check if the container is running
docker ps

# Restart the database
npm run db:stop
npm run db:start

# Check database logs
npm run db:logs
```

### Port Already in Use
If port 3000 or 3306 is already in use:
- For the app: Kill the process using port 3000
- For the database: Change the port in `docker-compose.yml`

### Migration Issues
If migrations fail:
```bash
# Reset the database (WARNING: deletes all data)
npm run db:reset

# Push migrations again
npm run db:push
```

## License

MIT
