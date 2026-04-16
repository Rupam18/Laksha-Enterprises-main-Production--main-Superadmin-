# 🐔 PoultryPro360 — Advanced SaaS Poultry Management System

**PoultryPro360** is a premium, enterprise-grade Multi-Tenant Poultry Management SaaS platform designed to streamline operations, finances, and logistics for poultry businesses of all sizes.

![License](https://img.shields.io/badge/License-Proprietary-blue.svg)
![Java](https://img.shields.io/badge/Java-17-orange.svg)
![SpringBoot](https://img.shields.io/badge/Spring%20Boot-3.4.1-green.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)

---

## 🌟 Vision
PoultryPro360 is built with a "Production-First" mindset, ensuring data isolation, high performance, and robust security for every tenant. Whether you are a small farm or a large-scale enterprise, the platform scales with your needs, centralizing all facets of poultry management into a single, intuitive dashboard.

---

## ✨ Core Business Modules

### 📦 1. Procurement & Inventory
Efficiently track the start of your supply chain.
- **Bird Procurement**: Log bird batches by variety, age, and vendor.
- **Feed & Medicine**: Track inventory orders for feed, supplements, and vaccines.
- **Vendor Management**: Maintain a central registry of suppliers with credit/debit tracking.
- **Purchase Payments**: Automated balance management for pending vendor dues.

### 💰 2. Sales & Distribution
Maximize revenue with multi-channel sales workflows.
- **Bulk Sales**: Manage large-scale bird and egg distributions to wholesalers.
- **Retail Point-of-Sale**: Specialized interface for small-scale retail transactions.
- **Automated Invoicing**: Generate professional PDF/Excel invoices for every sale.
- **Buyer Directory**: Segment customers and track their lifetime purchase value.

### 📈 3. Financial Analytics
Real-time insights into your farm's financial health.
- **Income/Expense Categorization**: Map every rupee to categories (Feed, Electricity, Labor, etc.).
- **Profit Analysis**: Dynamic calculation of net profit after accounting for mortality and operational costs.
- **Bank Management**: Reconcile multiple bank accounts and track digital/cash payment modes.

### 🏥 4. Health & Monitoring
Precision tracking of flock performance.
- **Mortality Tracking**: Log mortality rates per stage (Brooding, Growing, Laying).
- **Stage-Wise Reporting**: Analyze which stages incur the highest losses to optimize care.
- **Audit Logging**: Every action is timestamped and attributed to a user for total transparency.

---

## 🛡️ Enterprise-Grade Architecture

### 🏢 Multi-Tenant SaaS Engine
- **Secure Data Isolation**: Each tenant (Company) operates in a strictly segregated environment.
- **Contextual Filtering**: The system automatically injects `company_id` filters into every database query, ensuring users never see data from another tenant.

### 🔐 Advanced Security (RBAC)
- **Role-Based Access**: Specialized views and permissions for **Admins**, **Accountants**, and **Staff**.
- **JWT-Powered**: Stateless, secure authentication using JSON Web Tokens.
- **Route Guarding**: Frontend routes automatically adapt based on the user's permission map.

---

## 🛠️ Technology Stack

### Backend (Java Ecosystem)
- **Framework**: Spring Boot 3.4.1 (Latest Stable)
- **Security**: Spring Security + JWT
- **Persistence**: Spring Data JPA + Hibernate
- **Database**: PostgreSQL
- **Mapping**: MapStruct (for efficient DTO transformation)
- **Validation**: Jakarta Bean Validation

### Frontend (React Ecosystem)
- **Framework**: React 18.3+
- **Styling**: Tailwind CSS + Vanilla CSS (Premium Aesthetics)
- **Animations**: Framer Motion (Micro-interactions)
- **Charts**: Chart.js & Recharts (Data Visualization)
- **Building**: Craco (Custom React App Configuration)

---

## ⚙️ Quick Start Guide

### 1. Prerequisites
- **JDK 17**: [Download Here](https://www.oracle.com/java/technologies/javase-jdk17-downloads.html)
- **Node.js 18+**: [Download Here](https://nodejs.org/)
- **PostgreSQL**: [Download Here](https://www.postgresql.org/)

### 2. Automatic Setup (Recommended for Mac/Linux)
We have provided a unified script to launch both services in one command:
```bash
chmod +x start-all.sh
./start-all.sh
```

### 3. Manual Installation

#### Backend
```bash
cd poultrypro360
# Ensure Java 17 is active
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
./mvnw spring-boot:run
```

#### Frontend
```bash
cd frontend
npm install
npm start
```

---

## 📂 Project Structure
```text
├── poultrypro360/       # Spring Boot API
│   ├── src/             # Core Java Logic
│   └── pom.xml          # Maven dependencies
├── frontend/            # React Application
│   ├── src/             # Components, Pages, State
│   └── package.json     # Node dependencies
└── start-all.sh         # Unified launch script
```

---

## 📝 License & Attribution
**Copyright © 2026 Laksha Enterprises.**
All rights reserved. Proprietary software. Unauthorized copying of this file, via any medium, is strictly prohibited.

---
> [!TIP]
> **Pro-Tip**: Use the **Audit Log** module periodically to review staff activities and ensure data integrity across your multi-tenant environment.