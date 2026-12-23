# Smart Expense Tracker

A full-stack personal finance management application
that helps users track income, manage expenses,
set monthly budgets, and visualize financial reports.

## Key Features

- Secure user registration and login
- BCrypt password hashing
- Income and expense management
- Create, Read, Update and Delete (CRUD) operations
- Category-wise expense tracking
- Monthly budget management
- Automatic budget warning alerts
- Interactive Pie and Bar Charts
- Monthly financial reports
- CSV report export
- Responsive and professional user interface
- User-specific transaction management

## Technology Stack

| Layer | Technology |
|---|---|
| Programming Language | Java |
| Backend | Spring Boot |
| Frontend | HTML, CSS, JavaScript |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, BCrypt, CSRF |
| Data Visualization | Chart.js |
| Build Tool | Maven |
| Version Control | Git and GitHub |
| IDE | IntelliJ IDEA |

## System Architecture

```text
Frontend (HTML, CSS, JavaScript)
              |
         REST APIs
              |
       Controller Layer
              |
        Service Layer
              |
       Repository Layer
              |
        MySQL Database
```

## Database Design

- users
- transactions
- budgets

Each user can manage multiple transactions and
set an individual budget for each month.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/transactions | View transactions |
| POST | /api/transactions | Add transaction |
| PUT | /api/transactions/{id} | Update transaction |
| DELETE | /api/transactions/{id} | Delete transaction |
| GET | /api/budgets | View budget by month and year |
| POST | /api/budgets | Set or update budget |

## Smart Budget Alerts

| Budget Utilization | Status |
|---|---|
| Below 80% | Within Budget |
| 80% to below 100% | Warning |
| Exactly 100% | Budget Reached |
| Above 100% | Budget Exceeded |

## Installation and Setup

### Prerequisites

- Compatible Java JDK (JDK 25 used in development)
- MySQL Server
- Git
- IntelliJ IDEA (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/teja68419-web/smart-expense-tracker.git
cd smart-expense-tracker
```

### 2. Configure MySQL

Run the following SQL as a MySQL administrator.
Replace the placeholder with your own strong password.

```sql
CREATE DATABASE expense_tracker;

CREATE USER 'expense_user'@'localhost'
IDENTIFIED BY 'REPLACE_WITH_YOUR_PASSWORD';

GRANT ALL PRIVILEGES ON expense_tracker.*
TO 'expense_user'@'localhost';
```

Set the DB_PASSWORD environment variable to the
password of expense_user.

Never commit database credentials to GitHub.

### 3. Run the Application

Open the project in IntelliJ IDEA and run
SmartExpenseTrackerApplication.java.

Ensure DB_PASSWORD is available to the application.

Alternatively, use Maven Wrapper on Windows:

```bash
mvnw.cmd spring-boot:run
```

### 4. Open the Application

http://localhost:8080

## Security Features

- BCrypt password hashing
- Session-based authentication
- CSRF protection
- Server-side input validation
- User-specific data access
- Environment-based database password configuration

## Learning Outcomes

- Full-stack application development
- REST API design and implementation
- Spring Boot layered architecture
- Relational database management
- Authentication and authorization
- Financial data visualization
- Git and GitHub integration

## Project Demo

The application can be run locally using Spring Boot and MySQL.

Local URL: http://localhost:8080

Cloud deployment is currently inactive.

## Developer

Developed by Teja

GitHub: https://github.com/teja68419-web
![Smart Expense Tracker Dashboard](dashboard.png.png)
## Project Screenshots

### Login Page

![Login Page](dashboard.png.png)

### Financial Dashboard

![Financial Dashboard](financial-dashboard.png)
