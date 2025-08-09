# Raise Point Capital

## Overview

Raise Point Capital is a comprehensive MTT (Multi-Table Tournament) poker investment and staking platform that connects investors with tournament poker players. The application enables investors to stake poker players, track tournament performance metrics, manage contracts, and monitor returns on investment through PokerTracker 4 report analysis. Players can upload PT4 reports to showcase their tournament skills and receive backing from investors.

The platform features a full-stack TypeScript architecture with a React frontend, Express.js backend, PostgreSQL database with Drizzle ORM, and comprehensive authentication and session management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Routing**: Wouter for client-side routing with protected routes
- **State Management**: TanStack Query (React Query) for server state and caching
- **Forms**: React Hook Form with Zod validation
- **Authentication**: Context-based auth provider with session management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Passport.js with local strategy and session-based auth
- **Session Storage**: PostgreSQL session store with express-session
- **Security**: Bcrypt-style password hashing using Node.js crypto scrypt
- **API Design**: RESTful endpoints with consistent error handling
- **Development**: Hot reload with tsx for development server

### Database Design
- **Database**: PostgreSQL with connection pooling
- **ORM**: Drizzle ORM with type-safe queries and migrations
- **Schema Structure**:
  - Users table with role-based access (investor, player, admin)
  - Players table extending user data with poker-specific metrics
  - Contracts table for staking agreements between investors and players
  - Sessions table tracking individual poker sessions and results
  - Portfolios table for investor portfolio management
  - Messages table for internal communication system

### Key Features Architecture
- **MTT Portfolio Management**: Tournament-focused ROI, profit/loss tracking, and ITM% analytics
- **PokerTracker 4 Integration**: PT4 report analysis for comprehensive tournament statistics
- **Tournament Analytics**: ROI, ITM%, average profit per tournament, final table %, bubble analysis
- **Contract System**: Tournament-specific staking agreements with profit sharing and buy-in limits
- **Player Edge Scoring**: Comprehensive scoring system based on tournament metrics and trends
- **Manual Dashboard Updates**: Players can update results that reflect on investor dashboards
- **Messaging System**: Internal communication with read/unread status tracking

### Development Patterns
- **Code Organization**: Monorepo structure with shared schema and types between client and server
- **Type Safety**: End-to-end TypeScript with shared Zod schemas for validation
- **Component Architecture**: Reusable UI components with consistent design system
- **API Communication**: Centralized query client with automatic error handling and retry logic
- **Protected Routes**: Authentication-based route protection with loading states

## External Dependencies

### Core Runtime Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver with WebSocket support
- **drizzle-orm**: Type-safe PostgreSQL ORM with migration support
- **express**: Web application framework for Node.js
- **passport**: Authentication middleware with local strategy
- **express-session**: Session management with PostgreSQL store

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing
- **@radix-ui/***: Unstyled, accessible UI component primitives
- **react-hook-form**: Performant form library with validation
- **tailwindcss**: Utility-first CSS framework
- **date-fns**: Date manipulation and formatting

### Development Dependencies
- **vite**: Fast development server and build tool
- **typescript**: Type checking and compilation
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundler for production builds
- **drizzle-kit**: Database migration and management tools

### UI and Styling
- **shadcn/ui**: Pre-built component library with Tailwind CSS
- **class-variance-authority**: Utility for creating type-safe CSS variants
- **clsx**: Conditional className utility
- **tailwind-merge**: Utility for merging Tailwind CSS classes

### External Integrations
- **Chart.js**: Data visualization for performance charts and analytics
- **Replit**: Development environment integration with error overlay and cartographer
- **connect-pg-simple**: PostgreSQL session store for Express sessions