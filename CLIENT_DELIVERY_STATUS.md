# Premier Polmarex ERP & AI Platform — Client Requirements Audit & Delivery Roadmap

**Client**: Shahab (CEO) — Premier Polmarex Inc.  
**Connected Brands & Storefronts**:  
1. [`www.premierpolmarex.ca`](https://www.premierpolmarex.ca) — B2B Wholesale & Foodservice Distribution  
2. [`www.maplemart.com`](https://www.maplemart.com) — B2C & Retail Marketplace  
3. [`www.nutrogusto.com`](https://www.nutrogusto.com) — Brand Direct (Organic & Specialty Preserves/Foods)

---

## Executive Summary: What Is Done vs. What Is Remaining

| Area / Phase | Current Completion | Status Summary |
| :--- | :---: | :--- |
| **Core UI, Light/Dark Theme & 12 ERP Modules** | **100% Done** | Executive Overview, Products, Orders, Inventory, Forecasting, Receivables, Customers/CRM, Leads, Sales Reps, AI Agents, Reports, Integrations, Settings. |
| **Module 1: Lead Generation Agent & Pipeline** | **95% Done** | Storefront webhook ingestion (`premierpolmarex.ca`, `maplemart.com`, `nutrogusto.com`), B2B/B2C lead scoring (0–100), Kanban & Table views, rep assignment, and AI follow-up queueing are live. *Remaining: Live production DNS/Shopify/WooCommerce webhook keys & external Apollo/Google Maps API keys.* |
| **Module 2: Customer Engagement & Retention Agent** | **95% Done** | Customer 360 drawer, 45d At-Risk / 90d Inactive segmentation, CASL marketing consent & unsubscribe blocking, AI Personalized Follow-Up generator, Excel `.xlsx`/`.csv` import/export, and human-in-the-loop approval queue are live. *Remaining: Live SendGrid/M365 SMTP & Twilio SMS/WhatsApp production credentials.* |
| **Module 3: Sales Reps Dashboard & Route Planner** | **100% Done** | Rep productivity KPIs, Sales by Brand charts, Target vs. Actual tracking (Red/Amber/Green flags), Rep-owned Receivables aging (`0–30`, `31–60`, `61–90`, `90+`), Weekly Route Planner by day/city, and the **"Ask Your Data" AI Insights Assistant** are live. *Remaining: Optional Google Routes API key for live turn-by-turn GPS distances.* |
| **Module 4: Inventory & Forecasting Agent** | **95% Done** | Multi-warehouse stock tracking (Toronto, Cold Store, Montreal, Vancouver, Calgary), Critical Items watchlist, Days-of-Cover vs. Supplier Lead Time, Reorder Point math, PO Approval Queue, and Closed-Loop Stock Replenishment are live. *Remaining: Optional external Python FastAPI Prophet/XGBoost microservice if moving beyond built-in seasonal velocity engine.* |
| **Canadian Compliance & Localization** | **90% Done** | CAD (`$`) currency formatting, Canadian cities/provinces, CASL consent & unsubscribe enforcement (`Customers.jsx`), and PIPEDA audit logs (`AuditLog`) are implemented. *Remaining: Full French (FR-CA / Quebec Law 25) UI translation toggle & GST/HST/PST tax breakdown line items on PDF invoices.* |

---

## Module-by-Module Detailed Breakdown (What Is Built & Where It Lives)

### 1. Lead Generation Agent & B2B/B2C Pipeline
- **Files**: [`src/pages/Leads.jsx`](./src/pages/Leads.jsx), [`src/pages/AIAgents.jsx`](./src/pages/AIAgents.jsx), [`server/scheduler.js`](./server/scheduler.js), [`server/routes/api.js`](./server/routes/api.js)
- **What Is Done**:
  - **Connected 3-Website Storefront Bar**: Displays live connection pills for `www.premierpolmarex.ca` (B2B Wholesale), `www.maplemart.com` (B2C & Retail), and `www.nutrogusto.com` (Brand Direct).
  - **Live Storefront Webhook Endpoint (`POST /api/webhooks/storefront`)**: Captures inbound B2B/B2C leads, calculates a **0–100 Lead Score** (`Hot 70+`, `Warm 45–69`, `Cold <45`), assigns the lead to the regional Sales Rep, and automatically triggers the **Lead Generation Agent** to create an approval task.
  - **1-Click Webhook Simulator**: Both `Leads.jsx` and `AIAgents.jsx` include a **"Simulate Live Website Webhook"** button so Shahab can test live lead capture during a demo.
  - **Table & 7-Stage Kanban Pipeline**: Supports `New` → `Contacted` → `Qualified` → `Proposal` → `Negotiation` → `Won` → `Lost`.
  - **Closed-Loop Approval Execution**: Clicking **Approve** on a Lead task in `AIAgents.jsx` automatically updates the Lead's stage in `Leads.jsx` from `New` → `Contacted` and schedules the next follow-up date (+3 days).
- **What Is Remaining for Production Go-Live**:
  - Connect actual website contact/checkout forms on `premierpolmarex.ca`, `maplemart.com`, and `nutrogusto.com` to point their webhook URL to `POST /api/webhooks/storefront`.
  - Optional: Connect Apollo.io / Google Places API key if automated outbound B2B scraping of Canadian grocery stores/restaurants is desired.

---

### 2. Customer Engagement & Retention Agent (CRM)
- **Files**: [`src/pages/Customers.jsx`](./src/pages/Customers.jsx), [`src/pages/AIAgents.jsx`](./src/pages/AIAgents.jsx), [`server/scheduler.js`](./server/scheduler.js)
- **What Is Done**:
  - **Automated Inactivity Segmentation**: Customers are automatically segmented into `All`, `High value`, `Active` (<45 days), `At risk` (45–89 days without an order), `Inactive` (90+ days without an order), and `New`.
  - **Customer 360 Drawer**: Shows lifetime spend, average order value, total orders, outstanding AR balance, payment terms (`Net 15`, `Net 30`, `Net 60`), preferred product categories/brands, and account notes.
  - **CASL Compliance & Unsubscribe Guardrail**: Checks `consent_marketing` and `unsubscribed` flags before drafting any outreach. Unsubscribed accounts display a red compliance block and cannot be messaged.
  - **AI Personalized Follow-Up Generator**: Reads the customer's purchase history and preferred brands (*Nutro Gusto, Herbapol, Krakus, E.Wedel*), explains **Why this message**, recommends specific SKUs from their history, generates an editable email subject & body, and queues it into the **AI Agents Approval Queue** (`Queue for approval`).
  - **Excel / CSV Bulk Customer Import**: Supports `.xlsx`, `.xls`, and `.csv` drag-and-drop upload with duplicate merging (`Import Excel` button + downloadable sample template).
- **What Is Remaining for Production Go-Live**:
  - Plug in production **SendGrid / Microsoft 365 / AWS SES** credentials in `Integrations.jsx` so approved emails physically send to customer inboxes.
  - Plug in **Twilio SMS / WhatsApp Business API** if Shahab wants SMS/WhatsApp reorder reminders in Phase 3.

---

### 3. Sales Reps Dashboard & Weekly Route Planner
- **Files**: [`src/pages/Representatives.jsx`](./src/pages/Representatives.jsx), [`src/pages/Receivables.jsx`](./src/pages/Receivables.jsx)
- **What Is Done**:
  - **Individual Rep Productivity**: Tracks total sales, target achievement %, completed visits, order count, lead conversion rate, repeat customer orders, and rep-owned overdue receivables.
  - **Sales Performance by Brand**: Visualizes brand mix (*Nutro Gusto, Canachef, Krakus, Herbapol, E.Wedel, PastaCo, Europicks*) across representatives and territories.
  - **Target vs. Actual Lag Detection**: Highlights reps missing targets with Red (<50%), Amber (50–79%), and Green (80%+) badges and progress bars.
  - **Customer Receivables & Aging Buckets**: Full aging breakdown (`Current`, `1–30 days`, `31–60 days`, `61–90 days`, `90+ days`) per customer and per sales rep, plus payment recording modal.
  - **Suggested Weekly Route Planner**: Sequences next week's customer stops grouped by day and territory (`Monday` to `Friday`), combining high-value reorder candidates + overdue AR collection stops, with 1-click **Publish route plan**.
  - **"Ask Your Data" AI Insights Assistant Tab**: Interactive natural-language query panel on the Sales Reps Dashboard where managers/CEO can click or type questions like *"Which rep is behind on Maple / Nutro Gusto brand this month?"* or *"Who has the highest overdue customer receivables?"* and get instant answers backed by live ERP data.
- **What Is Remaining for Production Go-Live**:
  - Optional: Connect **Google Routes / Maps API Key** if real-time driving mileage and turn-by-turn map embeds are desired inside the Route Planner tab.

---

### 4. Inventory Management & Demand Forecasting Agent
- **Files**: [`src/pages/Inventory.jsx`](./src/pages/Inventory.jsx), [`src/pages/Forecasting.jsx`](./src/pages/Forecasting.jsx), [`src/pages/AIAgents.jsx`](./src/pages/AIAgents.jsx)
- **What Is Done**:
  - **Real-Time Multi-Warehouse Monitoring**: Tracks `On Hand`, `Allocated`, `Available`, `Reorder Point`, and `Days of Cover` across **Toronto Distribution Centre**, **Cold Store Toronto**, and regional warehouses.
  - **Critical Items Watchlist**: Filters SKUs by `Out of stock`, `Low stock`, `Optimal`, and `Overstock`, plus movement velocity (`Fast`, `Medium`, `Slow`).
  - **Demand Forecasting & Order Planning**: Calculates 30/60/90-day demand forecasts, compares **Days of Cover vs. Supplier Lead Time** (e.g., 14 days cover left vs. 21 days supplier lead time), and recommends exact Purchase Order quantities.
  - **Closed-Loop PO Approval**: Approving an Inventory Forecasting task in `AIAgents.jsx` or `Forecasting.jsx` automatically logs a Purchase Order receipt in `InventoryMovement` and replenishes the SKU's available stock in `Inventory.jsx`.
- **What Is Remaining for Production Go-Live**:
  - Optional: If Shahab wants deep statistical ML forecasting (Prophet / XGBoost) beyond moving-average & seasonal velocity rules, connect an external Python FastAPI forecasting container.

---

## Phase-by-Phase Delivery Checklist (Against Your 24-Week Plan)

- [x] **Phase 0: Discovery & Data Model** — Core entities (`Customer`, `Order`, `OrderItem`, `Product`, `InventoryRecord`, `InventoryMovement`, `Representative`, `SalesTarget`, `CustomerVisit`, `Invoice`, `Payment`, `Lead`, `Task`, `AIRecommendation`, `AgentRun`, `AuditLog`) modeled and seeded with realistic Canadian food distribution data.
- [x] **Phase 1: Foundation & RBAC UI** — Multi-company selector (`All companies`, `Premier Polmarex`, `MapleMart`, `NutroGusto`), global period filter (`30d`, `90d`, `6m`, `12m`), Light/Dark theme, Audit Logs, Role/User management in `Settings.jsx`, and Excel/CSV import/export.
- [x] **Phase 2: Sales Reps Dashboard** — Rep productivity, brand charts, target vs. actual flags, AR aging, weekly route planner, and **"Ask your data" AI Assistant** completed.
- [x] **Phase 3: Customer Engagement & Retention Agent** — Customer 360, 45d/90d inactivity rules, CASL consent check, AI follow-up generator, and approval queue completed.
- [x] **Phase 4: Inventory & Forecasting Agent** — Multi-warehouse monitor, reorder point vs. lead time alerts, demand forecast table, and closed-loop PO approval completed.
- [x] **Phase 5: Lead Generation Agent** — 3-website acquisition banner, webhook ingestion endpoint (`POST /api/webhooks/storefront`), 0–100 lead scoring, Kanban pipeline, and rep handoff completed.
- [ ] **Phase 6: Live Third-Party Credentials & Go-Live (Remaining Client Inputs Needed)**:
  1. Confirm client's legacy accounting/ERP software (QuickBooks, SAP B1, Sage, Odoo, or Excel) to map live nightly sync in `Integrations.jsx`.
  2. Add production API keys (`ANTHROPIC_API_KEY` / `OPENAI_API_KEY`, `SENDGRID_API_KEY`, and Shopify/WooCommerce webhook secrets) in `.env`.
  3. Confirm whether French (`FR-CA`) toggle and GST/HST/PST invoice PDF printing are required for Phase 1 launch.

