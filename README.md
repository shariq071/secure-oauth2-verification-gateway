# Secure OAuth2 Account-Linking & Verification Gateway

A high-performance, enterprise-grade service designed to securely bridge Discord OAuth2 identities with external system profiles, such as Minecraft UUID layers. Built with a heavy emphasis on zero-trust verification and robust state management.

## Key Architectural Features

- **Layered Architecture:** Decoupled routes, controllers, and domain services to ensure strict separation of concerns.
- **Security State Verification:** Bulletproof CSRF protection mechanism utilizing cryptographically secure, ephemeral state tokens during the OAuth2 handshake.
- **Defensive Rate Limiting:** A rigorous sliding-window rate-limiter featuring automatic memory sweeping to prevent DDoS and brute-force exhaustion attacks.
- **Audit Trails:** Comprehensive logging and centralized auditing pipelines that track sensitive authentication events for compliance and debugging.
- **Multi-Stage Docker Build:** A heavily optimized, multistage production Dockerfile ensuring minimal image footprints and secure deployment boundaries.

## System Component Map

```text
secure-gateway/
├── prisma/               # Database schemas and generated Prisma client configurations
├── src/
│   ├── config/           # Centralized environment variable parsing and validation
│   ├── core/             # Application-wide middleware, custom errors, and crypto utilities
│   │   ├── errors/       # Standardized HTTP exception classes
│   │   ├── middleware/   # Express middlewares (Rate limiting, Error handling)
│   │   └── utils/        # Cryptography and generic utility functions
│   ├── database/         # Prisma instantiation and database connection logic
│   ├── modules/          # Isolated, domain-driven feature modules
│   │   ├── audit/        # Audit logging services
│   │   ├── auth/         # OAuth2 handshake, state generation, and callbacks
│   │   └── verification/ # Verification controllers bridging external identity layers
│   ├── app.ts            # Core Express application configuration and pipeline assembly
│   └── server.ts         # Application entry point and server initialization
├── Dockerfile            # Production-grade multi-stage container build
├── package.json          # Dependency and script management
└── tsconfig.json         # TypeScript compiler configuration
```

## Quick Start Guide

### 1. Clone the Repository

```bash
git clone https://github.com/shariq071/secure-oauth2-verification-gateway.git
cd secure-oauth2-verification-gateway
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build & Run via Docker

To build and run the service inside an isolated Docker container:

```bash
# Build the multistage image
docker build -t secure-gateway:production .

# Run the container mapping port 3000
docker run -p 3000:3000 --env-file .env secure-gateway:production
```
