# DELFOS V2 - Zenith ERP Module

This repository contains the source code for the DELFOS V2 module within Zenith ERP.

## Overview
DELFOS is an automated trading and risk management system integrated into Zenith ERP. It includes:
- **Core Engines**: Market Data, Volatility Regime (VRE), Opportunity Engine (OE).
- **Trading & Risk**: Campaign Manager, Risk Engine, Order Management System (OMS) Stub.
- **Dashboards**: Master Franchise View (Aggregated) and Franchise View (Individual).

## Project Structure
- `server/`: Backend API (Express/Node.js)
- `client/`: Frontend (React/Vite)
- `shared/`: Shared Types and Schemas (Drizzle ORM)

## Setup Instructions (Replit / Local)

### 1. Environment Variables
Create a `.env` file (or set Secrets in Replit) with the following:
```env
DATABASE_URL=postgresql://user:password@host:port/dbname
SESSION_SECRET=your_session_secret
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Migration
```bash
npm run db:push
```

### 4. Run Development Server
```bash
npm run dev
```

## Features Implemented
- **Authentication**: RBAC (Franqueadora, Master, Franquia).
- **Market Data**: Mock service for generating candles based on volatility regimes.
- **Risk Management**: Circuit breakers and risk budget multipliers.
- **Audit Log**: Immutable, hash-chained audit logs for all trading actions.
