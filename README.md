# Movie Booking System

A **professional online movie ticket booking platform** built with **Node.js**, **Express**, **MongoDB**, **EJS**, and **Bootstrap** featuring:

- User authentication and role-based access (User, Admin)
- Browse and search movies by multiple genres
- Movie detail pages with trailers, descriptions, and ratings
- Interactive seat selection with tiered pricing
- Booking management with email notifications
- Admin dashboard with analytics and user management
- Progressive Web App support (PWA), offline functionality
- Secure JWT authentication and protected routes

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Setup & Installation](#setup--installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## Features

- User registration and secure login with JWT
- Movie listing with advanced filters and search
- Add/edit/delete movies with genre management (Admin only)
- Dynamic seat map for bookings with real-time availability
- Email notifications on booking confirmation and cancellation
- Responsive UI with Bootstrap 5
- Full Progressive Web App (PWA) support with service workers
- Admin dashboard for analytics: bookings, revenue, user growth
- Role-based access controls for secure data management

---

## Tech Stack

- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Frontend:** EJS templating, Bootstrap 5, Vanilla JS
- **Email:** Nodemailer for transactional emails
- **PWA:** Service workers, web manifest, offline support
- **Authentication:** JSON Web Tokens (JWT)
- **Deployment:** Ready for Render, Heroku, or other Node.js hosts

---

## Setup & Installation

### Prerequisites

- Node.js (v16+)
- MongoDB (local or Atlas cluster)
- Gmail account (for email notifications)

### Getting Started

1. **Clone the repository:**


2. **Install dependencies:**


3. **Configure environment variables:**

Create a `.env` file at the root with:

DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
PORT=3000


4. **Run the application locally:**


5. **Access the app:**

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage

- Register a new user or login
- Explore movies, view details and trailers
- Select showtimes and choose seats visually
- Book tickets with real-time seat availability checks
- Manage and cancel bookings via dashboard
- Admin users can manage movies and view system analytics
- Install as PWA for offline and app-like experience

---

## Project Structure

/ (root)
├── app.js # Entry point server file
├── package.json
├── .env # Environment config (not in repo)
├── public/ # Static assets (css, js, images, icons)
├── src/
│ ├── controllers/ # Route controllers
│ ├── middleware/ # Auth and role-based middlewares
│ ├── models/ # Mongoose schemas and models
│ ├── routes/ # Express route definitions
│ ├── utils/ # Utilities (email, PWA helpers)
│ └── views/ # EJS templates
├── views/
│ ├── partials/ # Header, footer, navbar
│ ├── pages/ # Main pages
│ └── ... # Other template files



---

## Deployment

- Ensure environment variables are set in your hosting platform (Render, Heroku, etc.)
- Enable HTTPS and secure headers in production
- Use an external MongoDB (Atlas preferred for cloud apps)
- Setup email credentials securely
- Use process.env.PORT for dynamic port binding
- Configure CDN or asset caching for static files as needed

---

## Contributing

Pull requests, issues, and feature requests are welcome!  
Feel free to fork and improve the project.

---

## License

[MIT License](https://opensource.org/licenses/MIT)

---

## Contact

Your Name - vv5456462@gmail.com  
GitHub: [vishal](https://github.com/vishal0205)

---

**Thank you for checking out this project!**  
Built and maintained by [vishal].

---

