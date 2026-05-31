# Smart Grocery List & Inventory Manager (PantryMaster Engine)

An industry-oriented, multi-tenant full-stack food supply and storage asset tracking system. Built using the **MERN (MongoDB, Express.js, React, Node.js)** architectural pattern, this application automates kitchen asset lifecycles, computes dynamic stock depletion metrics, and isolates data environments securely between different user accounts.

---

## 🎯 Problem Statement & Impact

In domestic environments, hostel messes, small cafes, and cloud kitchens, poor inventory visibility consistently causes two major bottlenecks: **capital waste through food spoilage** and **operational delays due to unexpected stockouts**. 

This project delivers an engineering solution to these problems by replacing manual tracking with a data-driven system. It monitors expiration date thresholds and automatically calculates restock requirements using lower-bound parameters ($Q_{current} \le Q_{minimum}$).

---

## 🚀 Key Functional Features

* **Secure Multi-Tenant Authentication:** Implements stateless route protection using JSON Web Tokens (JWT) and encrypted passphrase hashing via `bcryptjs`.
* **Dynamic Low-Stock Detection Engine:** Automatically tracks storage levels in real time and highlights items that cross safety limits.
* **Automated Procurement List Generation:** Automatically calculates exact restock quantities using a smart replenishment formula:  
  $$\text{Order Quantity} = (2 \times \text{Minimum Threshold}) - \text{Current Stock}$$
* **Perishable Lifespan Monitoring:** Tracks expiration dates and categorizes inventory into live status buckets (Nominal, Expiring Within 72 Hours, or Expired).
* **Data-Informed Control Matrix:** Displays overall storage health and system analytics counters at a glance on a centralized dashboard.

---

## 🏗️ System Architecture Layout

The application utilizes a decoupled, client-server system structure designed for high availability and fast response times:

```text
[ Presentation Layer: React SPA ]
               │
      (HTTPS / JSON Payload)
               │
               ▼
[ Logic Gateway: Express REST Router ] <─── [ Auth Guard: JWT Middleware ]
               │
        (Mongoose Drivers)
               │
               ▼
[ Persistence Layer: MongoDB Cluster ]