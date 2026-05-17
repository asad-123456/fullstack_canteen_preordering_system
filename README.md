# 🍔 NED Canteen Management System

A sophisticated, full-stack web application engineered to digitize and optimize cafeteria operations at NED University. By bridging the gap between students and canteen staff, this platform introduces a robust digital wallet, real-time order tracking, and data-driven administrative workflows, replacing legacy cash-and-carry systems with a high-integrity digital ecosystem.

## ✨ Key Features

### 🎓 For Students
* **Seat Number Authentication:** Secure registration strictly bound to valid university seat numbers (e.g., `CS24082`).
* **NED Digital Wallet:** A seamless, integrated payment gateway for instant, cashless transactions and balance top-ups.
* **Smart Menu & Live Ordering:** Browse categorized menus featuring real-time availability, trending items, and community ratings.
* **Real-Time Tracking:** Monitor order progression from *Preparing* to *Ready* and *Completed*.
* **Community Feedback:** Rate and review meals to foster continuous quality improvement.

### 👨‍💼 For Administrators
* **Analytics Dashboard:** Gain actionable insights through high-contrast visualizations, including revenue trend lines and order distribution charts based on historical and live data.
* **Dynamic Menu Control:** Full CRUD operations for menu management, dynamic pricing, and highlighting popular items.
* **Automated Inventory:** Live stock monitoring that auto-deducts upon purchase, supplemented by manual restock controls.
* **Order Fulfillment Portal:** A dedicated, streamlined interface for staff to manage queues and notify students when meals are ready.
* **Data Export:** Single-click CSV exports for sales and inventory reports, auto-adjusted and pre-formatted for spreadsheet applications.

## 🏗️ Technical Architecture

Designed for scalability, performance, and uncompromising data integrity:

* **Frontend:** Crafted with **React.js** and **Vite**, styled via **Tailwind CSS** for a responsive, presentation-grade UI with dynamic Light/Dark mode support.
* **Backend:** A high-throughput **FastAPI (Python)** server handling complex business logic, security protocols, and robust transaction management.
* **Database:** Powered by **Oracle Database** (via the `oracledb` driver) for enterprise-level data orchestration.

## 🗄️ Advanced RDBMS Concepts Applied

This application serves as a practical showcase of core database engineering principles:

* **3NF Normalization:** A highly structured schema encompassing 10+ distinct tables (Users, Students, Admins, Orders, Inventory, Payments, Feedback, etc.) to eradicate data redundancy.
* **ACID Compliance:** Strict commit/rollback transaction boundaries guarantee that wallet deductions and inventory updates succeed or fail as a single unit.
* **Pessimistic Concurrency Control:** Employs `SELECT ... FOR UPDATE` row-level locks during checkout to prevent race conditions (e.g., simultaneous purchases of the last inventory item).
* **Robust Data Integrity:** Enforces referential integrity (Foreign Keys), domain constraints (Regex checks), and database-level rules (`CHECK (balance >= 0)`, `ON DELETE CASCADE`).
* **Complex Aggregations:** Leverages native Oracle SQL functions (`TO_CHAR`, `TRUNC`, `NVL`, `AVG`, `SUM`) to compute time-series analytics and financial aggregates.

## 🚀 Project Status

**Demo-Ready:** The system is pre-populated with a rich, seeded dataset of historical sales, student accounts, and inventory records. It is fully primed for presentation, guaranteeing that all dashboards, reports, and analytical graphs render beautifully right out of the box.
