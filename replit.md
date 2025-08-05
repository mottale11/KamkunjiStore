# E-Commerce Marketplace

## Overview

A full-stack second-hand marketplace application called "Kamkunji Ndogo" that allows users to browse, purchase, and sell second-hand items. The platform features customer authentication via Replit Auth, an admin dashboard for managing products and orders, and a comprehensive e-commerce workflow including shopping cart, checkout, and item submission systems.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript SPA**: Built with Vite for fast development and optimized builds
- **Routing**: Client-side routing using Wouter for lightweight navigation
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Component Structure**: Organized into pages, components (UI, layout, admin), and shared utilities

### Backend Architecture
- **Express.js API Server**: RESTful API with TypeScript support
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Dual authentication system:
  - Replit Auth for customer authentication using OpenID Connect
  - JWT-based authentication for admin users with bcrypt password hashing
- **Session Management**: PostgreSQL-based session storage for customer sessions
- **API Design**: RESTful endpoints with proper error handling and middleware

### Data Storage Solutions
- **Primary Database**: PostgreSQL (Neon serverless) for all application data
- **Schema Design**: Comprehensive schema with tables for:
  - Users (customers via Replit Auth)
  - Admin users (separate admin accounts)
  - Products with categories, images, and inventory tracking
  - Orders with line items and status tracking
  - Shopping cart functionality
  - Item submissions for users wanting to sell items
  - Session storage for authentication

### Authentication and Authorization
- **Customer Authentication**: Replit OpenID Connect integration with automatic user provisioning
- **Admin Authentication**: Separate JWT-based system with email/password login
- **Authorization Middleware**: Route protection for authenticated users and admin-only endpoints
- **Session Persistence**: Secure session management with HttpOnly cookies

### External Dependencies
- **Database Hosting**: Neon PostgreSQL serverless database
- **Authentication Provider**: Replit OpenID Connect service
- **Image Handling**: Unsplash integration for placeholder images and image URL storage
- **UI Components**: Radix UI primitives for accessible component base
- **Development Tools**: Replit-specific plugins for development environment integration

The architecture follows a clean separation of concerns with shared types between frontend and backend, comprehensive error handling, and a scalable database design that supports both B2C marketplace functionality and admin management features.