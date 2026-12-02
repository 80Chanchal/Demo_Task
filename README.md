# Panchakarma / Ayurvedic Treatment Center Management System

Built from the two reference forms:
1. **पंचकर्म तपशील (Panchakarma register slip)** — patient, room, and day-wise treatment amounts.
2. **मोफत रूग्णतपासणी सेवा (Case Paper)** — patient examination (Nadi, Jivha, Netra, Nakh, Mal, Mutra,
   Raktadab, Tapa, Kshudha, Tapman, Satva, Prakruti, Agni, Koshtha) with symptoms & treatment per row.

## Tech Stack
- **Frontend:** React 18 (React Router, Axios)
- **Backend:** Spring Boot 3 (Java 17, Spring Web, Spring Data JPA, Bean Validation)
- **Database:** PostgreSQL (local)
- **Architecture:** Frontend → REST API (Spring Boot) → PostgreSQL. The frontend never talks to the DB directly.

## Database Design

| Table | Purpose | Key relationships |
|---|---|---|
| `doctors` | Doctor master | 1 → many `case_papers` |
| `patients` | Patient master | 1 → many `case_papers`, `panchakarma_bookings` |
| `rooms` | Room type + rate (Special / Semi Special / General Ward) | 1 → many `panchakarma_bookings` |
| `treatment_master` | Panchakarma treatment catalog (Abhyanga, Swedan, Vaman, Virechan, Basti variants, Nasya, Shirodhara, Netratarpan, etc.) with default rate | 1 → many `booking_details` |
| `case_papers` | One row per patient visit/examination (case no, date, doctor, patient, Rx notes) | FK → `patients`, `doctors`; 1 → many `case_examinations` |
| `case_examinations` | One row per exam parameter (Nadi/Jivha/...) holding लक्षणे (symptoms) & चिकित्सा (treatment) | FK → `case_papers` |
| `panchakarma_bookings` | One row per treatment booking (booking no, date, room, meal, status, computed total) | FK → `patients`, `rooms`; 1 → many `booking_details` |
| `booking_details` | Treatment line items (treatment, days, amount) | FK → `panchakarma_bookings`, `treatment_master` |

All PKs are auto-generated (`IDENTITY`). Foreign keys enforce referential integrity. Booking totals
(`total_amount`) are computed server-side from `Σ(booking_details.amount) + room.ratePerDay × roomDays`,
never trusted from the client.

## Prerequisites
- JDK 17+
- Maven 3.8+ (or use the IDE's bundled Maven)
- Node.js 18+ and npm
- PostgreSQL 14+ running locally

## 1. Database Setup
```sql
-- in psql or pgAdmin
CREATE DATABASE panchakarma_db;
```
The backend defaults to the `postgres` username and reads the database password from `DB_PASSWORD`.
In the same PowerShell window you will use to start the backend, set the credentials for your local
PostgreSQL instance:
```powershell
$env:DB_USERNAME = Read-Host "PostgreSQL username"
$secureDbPassword = Read-Host "PostgreSQL password" -AsSecureString
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", $secureDbPassword).Password
```
The database URL can be changed in `backend/src/main/resources/application.properties` if PostgreSQL
is not running at `localhost:5432`.

Tables are auto-created by Hibernate (`ddl-auto=update`) on first run, and `data.sql` seeds the
treatment list and room rates automatically.

## Authentication Setup
The application uses server-side sessions, BCrypt password hashing, CSRF protection, and administrator approval for new staff accounts. Existing API routes require an approved account.

Configure the initial administrator before starting the backend. Use a password of 12-64 characters; do not commit it to source control:
```powershell
$env:AUTH_BOOTSTRAP_ADMIN_EMAIL = Read-Host "Bootstrap admin email"
$securePassword = Read-Host "Bootstrap admin password" -AsSecureString
$env:AUTH_BOOTSTRAP_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
$env:AUTH_BOOTSTRAP_ADMIN_NAME = "Hospital Administrator"
```
The bootstrap administrator is created on first startup. If neither variable is set, the backend logs a warning and starts without an administrator; registrations remain pending until an administrator is configured. If only one variable is set, or the password is outside the allowed length, startup fails. Administrators can approve staff requests under **Account approvals**.

## 2. Run the Backend
```powershell
Set-Location backend
mvn spring-boot:run
```
When passing Spring Boot arguments from PowerShell, quote the entire Maven property so it is
passed as one argument:
```powershell
mvn spring-boot:run "-Dspring-boot.run.arguments=--debug"
```
API will be available at `http://localhost:8080/api`.

Quick check: open `http://localhost:8080/api/auth/csrf`; this public endpoint should return a CSRF token.
Other API routes require an approved account.

## 3. Run the Frontend
```bash
cd frontend
npm install
npm start
```
App opens at `http://localhost:3000`.

## Features Implemented
- Full CRUD: Patients, Doctors, Treatment Master, Room Master
- Patient search by name, phone, and exact age; doctor search by name or phone
- **Case Paper** entry with the 14-row examination grid (matches form 2 exactly), linked to a patient & doctor
- **Panchakarma Booking** entry with dynamic treatment line items (add/remove rows), room + meal selection,
  and a live-calculated total (auto-fills amount = rate × days per line, editable), matching form 1
- Booking status workflow (Active → Completed), search/filter on patients
- Server-side validation (Bean Validation `@NotBlank`, `@NotNull`, `@Min`) with field-level error
  responses surfaced in the UI
- Global exception handling (404 for missing records, 400 for bad input/duplicates)
- CORS restricted to `localhost:3000`

## API Overview
| Resource | Endpoints |
|---|---|
| Patients | `GET/POST /api/patients`, `GET/PUT/DELETE /api/patients/{id}`, `GET /api/patients?name=` |
| Doctors | `GET/POST /api/doctors`, `GET/PUT/DELETE /api/doctors/{id}` |
| Treatments | `GET/POST /api/treatments`, `GET/PUT/DELETE /api/treatments/{id}` |
| Rooms | `GET/POST /api/rooms`, `GET/PUT/DELETE /api/rooms/{id}` |
| Case Papers | `GET/POST /api/case-papers`, `GET/PUT/DELETE /api/case-papers/{id}`, `GET ?patientId=` |
| Bookings | `GET/POST /api/bookings`, `GET/PUT/DELETE /api/bookings/{id}`, `PATCH /api/bookings/{id}/status`, `GET ?patientId=` |

## Next Steps (per your note on Change Requests)
This base is intentionally modular — new fields, statuses, or reports can be added without
restructuring: entities/DTOs/services/controllers are separated per resource, and the frontend has
one page + one API file per resource, so future CRs are isolated changes.
