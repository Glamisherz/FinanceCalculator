# Overview

This is a full-stack finance calculator application built with React and Express, specifically designed for Time Value of Money (TVM) calculations. The application mimics the functionality of professional financial calculators like the BA II Plus or HP 12CP, allowing users to calculate any one of five key financial parameters: Future Value (FV), Present Value (PV), Periodic Payment (PMT), Interest Rate (I/Y), or Number of Periods (N).

The application features a sophisticated financial calculation engine with amortization schedules, interactive charts using Chart.js, and a modern UI built with shadcn/ui components. It's structured as a monorepo with shared schemas and a clean separation between client and server code.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with **React 18** using Vite as the build tool and development server. The application uses a component-based architecture with:

- **UI Framework**: shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with a custom design system using CSS variables for theming
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (@tanstack/react-query) for server state management
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers
- **Charts**: Chart.js for financial data visualization

The frontend follows a modular component structure with reusable UI components in `/components/ui/` and feature-specific components for the TVM calculator functionality.

## Backend Architecture

The backend uses **Express.js** with TypeScript in ES module format. The server architecture includes:

- **Storage Layer**: Abstracted storage interface (`IStorage`) with an in-memory implementation (`MemStorage`) for development
- **Database Ready**: Drizzle ORM configured for PostgreSQL with schema definitions in the shared folder
- **Development Setup**: Vite middleware integration for seamless full-stack development
- **Build Process**: esbuild for production server bundling

The server currently provides a foundation for REST API development with placeholder routes and comprehensive error handling.

## Data Storage Design

The application is architected for PostgreSQL using:

- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Schema Location**: Shared schemas in `/shared/schema.ts` for type safety across client and server
- **Database Provider**: Configured for Neon Database (@neondatabase/serverless)
- **Migrations**: Drizzle Kit for database schema management
- **Validation**: Zod schemas generated from Drizzle tables for runtime validation

Currently implements a basic user schema as a foundation, with the storage interface ready for extension.

## Financial Calculation Engine

The core TVM calculation engine is implemented in pure TypeScript with:

- **Algorithms**: Mathematical functions for all five TVM parameters (FV, PV, PMT, I/Y, N)
- **Amortization**: Complete schedule generation with period-by-period breakdowns
- **Flexibility**: Support for different payment timing (beginning/end of period) and compounding frequencies
- **Validation**: Input validation and error handling for edge cases

## Development Workflow

The application uses a monorepo structure with:

- **Shared Types**: Common TypeScript interfaces and Zod schemas in `/shared/`
- **Path Aliases**: Configured for clean imports across the application
- **Hot Reload**: Vite development server with Express middleware integration
- **Type Safety**: Comprehensive TypeScript configuration with strict mode enabled

The build process produces a bundled Express server and optimized React client for production deployment.

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database provider for production data storage
- **Drizzle ORM**: TypeScript ORM for database operations and schema management

## UI and Styling
- **Radix UI**: Primitive components for accessibility-first UI development
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography
- **Chart.js**: Canvas-based charting library for financial data visualization

## Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Static type checking and enhanced developer experience
- **Replit Integration**: Development environment integration with runtime error overlay and cartographer

## Form and Validation
- **React Hook Form**: Performance-focused form library
- **Zod**: TypeScript-first schema validation
- **date-fns**: Date manipulation utilities for financial calculations

## Additional Libraries
- **Wouter**: Lightweight routing for single-page application navigation
- **React Query**: Server state management and caching
- **Embla Carousel**: Carousel component for UI interactions
- **class-variance-authority**: Utility for managing component variants