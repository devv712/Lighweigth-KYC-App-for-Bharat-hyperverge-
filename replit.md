# Overview

Bharat KYC is a comprehensive identity verification system designed specifically for rural India. The application provides a secure, multilingual (Hindi/English) KYC process with document verification, face authentication, and offline capabilities. Built as a full-stack web application with PWA features, it enables users to complete identity verification in 3 simple steps: document selection, document capture with OCR processing, and face verification.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Tailwind CSS with shadcn/ui component library for consistent, accessible design
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Internationalization**: Custom language provider supporting Hindi and English with comprehensive translation system
- **PWA Features**: Progressive Web App capabilities with offline support and mobile-first responsive design

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL for scalable cloud database hosting
- **File Upload**: Multer middleware for handling document and image uploads
- **Session Management**: Custom session handling with PostgreSQL storage

## Database Schema Design
- **KYC Sessions**: Core session management with language preferences, status tracking, and offline capabilities
- **Documents**: Document storage with OCR data, verification status, and file metadata
- **Face Verifications**: Biometric verification with liveness detection and face matching scores
- **Users**: Basic user authentication and management

## Authentication & Security
- **Session-based Authentication**: Server-side session management with secure cookies
- **File Security**: Secure file upload handling with type validation and size limits
- **Data Validation**: Zod schema validation for all API endpoints and form inputs

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon database connectivity
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect for database operations
- **@tanstack/react-query**: Server state management and API caching
- **multer**: File upload middleware for document and image processing

### UI & Styling
- **@radix-ui/**: Complete suite of accessible UI primitives for consistent component behavior
- **tailwindcss**: Utility-first CSS framework for responsive design
- **class-variance-authority**: Type-safe variant API for component styling
- **cmdk**: Command palette component for enhanced user interactions

### Development & Build Tools
- **vite**: Fast build tool with hot module replacement for development
- **typescript**: Type safety across the entire application stack
- **esbuild**: Fast JavaScript bundler for production builds

### Face Detection & OCR (Simulated)
- Mock implementations for face detection and OCR processing
- Production-ready architecture for integrating real computer vision services
- Confidence scoring and validation systems for document and face verification

### Offline Capabilities
- **LocalStorage**: Client-side data persistence for offline sessions
- **Service Worker Ready**: PWA architecture supporting offline functionality
- **Sync Mechanism**: Automatic data synchronization when connectivity is restored

The application follows a modular, scalable architecture with clear separation of concerns between frontend presentation, backend API logic, and data persistence layers. The system is designed to handle rural connectivity challenges with robust offline support while maintaining enterprise-grade security standards.