# TerraMetric - Land Management System

A comprehensive full-stack land management and GIS application built with **Spring Boot**, **MySQL**, and modern web technologies. TerraMetric enables users to visualize, manage, and analyze land plots with advanced mapping capabilities and admin analytics.

![Version](https://img.shields.io/badge/version-1.0-blue)
![Status](https://img.shields.io/badge/status-production--ready-brightgreen)
![License](https://img.shields.io/badge/license-MIT-green)
![Java](https://img.shields.io/badge/Java-17+-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.2-green)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Theme System](#theme-system)
- [User Guide](#user-guide)
- [Demo Credentials](#demo-credentials)
- [Performance](#performance)
- [Security](#security)
- [Browser Support](#browser-support)
- [Future Enhancements](#future-enhancements)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Documentation](#documentation)
- [License](#license)
- [Author](#author)
- [Acknowledgments](#acknowledgments)
- [Highlights](#highlights)

---

### Features

### User Features
- Secure user registration and login
- Interactive map using **Leaflet.js**
- Add, view, and search land plots
- Advanced search by location, category, and owner name
- CSV export for plot data
- Real-time map updates
- Responsive design for desktop and mobile

### Admin Features
- Admin dashboard with analytics and statistics
- Category-based plot analysis
- Data visualization using charts
- Recent plots monitoring
- Auto-refresh dashboard updates
- Admin-only access control

### Interactive Mapping
- Real-time map with satellite imagery
- Draw polygons to define land boundaries
- Automatic area calculation
- Color-coded plot categories:
  - Agriculture 🌾
  - Residential 🏠
  - Commercial 🏢

### Search and Filtering
- Search by plot number or location
- Filter by category
- Filter by area range
- Search by owner name
- Real-time suggestions
- Advanced query support

### Export and Reporting
- Export data as CSV
- Generate PDF reports
- Timestamped exports
- Professional formatting

### Measurement Tools
- Click-to-measure distances
- Accurate calculations using the Haversine formula
- Visual markers and polylines
- Real-time distance display

### Theme and UI
- Light, Dark, and Night mode
- Theme preference saved in localStorage
- Smooth transitions between themes
- Consistent design across all pages
- Modern and accessible UI

---

## Tech Stack

### Backend
- **Framework:** Spring Boot 3.2.2
- **Language:** Java 17
- **Database:** MySQL 8.0+
- **ORM:** Hibernate / JPA
- **Build Tool:** Maven 3.9+
- **Server:** Embedded Tomcat
- **API Style:** RESTful APIs with JSON responses

### Frontend
- **HTML5**
- **CSS3**
- **JavaScript (ES6+)**
- **Leaflet.js**
- **Chart.js**
- **Turf.js**
- **LocalStorage API**

### Tools and DevOps
- Git / GitHub
- Python HTTP Server or Node.js for frontend serving
- Ports:
  - Backend: `8080`
  - Frontend: `3000`

---

## Project Structure

```bash
TerraMetric/
├── backend/
│   ├── pom.xml
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/terrametric/
│   │   │   │   ├── TerraMetricApplication.java
│   │   │   │   ├── controller/
│   │   │   │   │   ├── HomeController.java
│   │   │   │   │   ├── PlotController.java
│   │   │   │   │   ├── UserController.java
│   │   │   │   │   └── AdminController.java
│   │   │   │   ├── model/
│   │   │   │   │   ├── Plot.java
│   │   │   │   │   ├── User.java
│   │   │   │   │   └── Admin.java
│   │   │   │   └── repository/
│   │   │   │       ├── PlotRepository.java
│   │   │   │       ├── UserRepository.java
│   │   │   │       └── AdminRepository.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── target/
│       └── terrametric-1.0.jar
│
├── frontend/
│   ├── login.html
│   ├── index.html
│   ├── dashboard.html
│   ├── css/
│   │   ├── style.css
│   │   ├── theme.css
│   │   └── advanced-features.css
│   └── js/
│       ├── auth.js
│       ├── map.js
│       ├── plots.js
│       ├── search.js
│       ├── units.js
│       ├── diagnostics.js
│       ├── theme.js
│       └── advanced-features.js
└── README.md
