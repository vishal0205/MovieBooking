const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS // Use App Password, not regular Gmail password
        }
    });
};

// Send booking confirmation email
const sendBookingConfirmation = async (userEmail, userName, booking, movie) => {
    try {
        const transporter = createTransporter();
        
        const seatsList = booking.seats.map(seat => seat.seatId).join(', ');
        const showDateTime = `${new Date(booking.showtime.date).toLocaleDateString()} at ${booking.showtime.time}`;
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .email-container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .ticket { background: white; border-radius: 10px; padding: 25px; margin: 20px 0; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
                    .booking-id { background: #667eea; color: white; padding: 10px; border-radius: 5px; display: inline-block; font-weight: bold; }
                    .seats { background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; }
                    .total { font-size: 1.3rem; color: #667eea; font-weight: bold; }
                    .footer { background: #333; color: white; padding: 20px; text-align: center; }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <h1>🎬 Booking Confirmed!</h1>
                    </div>
                    <div class="content">
                        <h2>Hi ${userName},</h2>
                        <p>Your movie ticket booking has been confirmed successfully!</p>
                        
                        <div class="ticket">
                            <h3>🎫 ${movie.title}</h3>
                            <p><strong>Show:</strong> ${showDateTime}</p>
                            <p><strong>Seats:</strong></p>
                            <div class="seats">${seatsList}</div>
                            <p><strong>Total Seats:</strong> ${booking.totalSeats}</p>
                            <p class="total">Total Amount: ₹${booking.totalAmount}</p>
                            <p><strong>Booking ID:</strong></p>
                            <div class="booking-id">${booking.bookingId}</div>
                        </div>
                        
                        <p>Please arrive at the theater at least 15 minutes before the show time.</p>
                        <p>You can view your booking details at any time by visiting your account dashboard.</p>
                        
                        <p>Thank you for choosing our Movie Booking System!</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2025 Movie Booking System | This is an automated email</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const mailOptions = {
            from: `"Movie Booking System" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `🎬 Booking Confirmed - ${movie.title}`,
            html: htmlContent
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Booking confirmation email sent to ${userEmail}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return false;
    }
};

// Send booking cancellation email
const sendBookingCancellation = async (userEmail, userName, booking, movie) => {
    try {
        const transporter = createTransporter();
        
        const showDateTime = `${new Date(booking.showtime.date).toLocaleDateString()} at ${booking.showtime.time}`;
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .email-container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; }
                    .header { background: #f44336; color: white; padding: 30px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .ticket { background: white; border-radius: 10px; padding: 25px; margin: 20px 0; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
                    .cancelled { background: #ffebee; border-left: 4px solid #f44336; padding: 15px; margin: 15px 0; }
                    .footer { background: #333; color: white; padding: 20px; text-align: center; }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <h1>🚫 Booking Cancelled</h1>
                    </div>
                    <div class="content">
                        <h2>Hi ${userName},</h2>
                        <div class="cancelled">
                            <p><strong>Your booking has been cancelled successfully.</strong></p>
                        </div>
                        
                        <div class="ticket">
                            <h3>Cancelled Booking Details:</h3>
                            <p><strong>Movie:</strong> ${movie.title}</p>
                            <p><strong>Show:</strong> ${showDateTime}</p>
                            <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
                            <p><strong>Refund Amount:</strong> ₹${booking.totalAmount}</p>
                        </div>
                        
                        <p>Your refund will be processed within 5-7 business days.</p>
                        <p>We hope to see you again soon!</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2025 Movie Booking System | This is an automated email</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const mailOptions = {
            from: `"Movie Booking System" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `🚫 Booking Cancelled - ${movie.title}`,
            html: htmlContent
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Cancellation email sent to ${userEmail}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending cancellation email:', error);
        return false;
    }
};

// Send new movie alert
const sendNewMovieAlert = async (userEmail, userName, movie) => {
    try {
        const transporter = createTransporter();
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .email-container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; }
                    .header { background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); color: white; padding: 30px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .movie-card { background: white; border-radius: 10px; padding: 25px; margin: 20px 0; box-shadow: 0 5px 15px rgba(0,0,0,0.1); display: flex; gap: 20px; }
                    .movie-poster { width: 120px; height: 180px; object-fit: cover; border-radius: 8px; }
                    .movie-info { flex: 1; }
                    .cta-button { background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; display: inline-block; margin-top: 20px; }
                    .footer { background: #333; color: white; padding: 20px; text-align: center; }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <h1>🎬 New Movie Alert!</h1>
                    </div>
                    <div class="content">
                        <h2>Hi ${userName},</h2>
                        <p>A new movie has just been added to our collection!</p>
                        
                        <div class="movie-card">
                            <img src="${movie.poster}" alt="${movie.title}" class="movie-poster">
                            <div class="movie-info">
                                <h3>${movie.title}</h3>
                                <p><strong>Genres:</strong> ${movie.formattedGenres}</p>
                                <p><strong>Director:</strong> ${movie.director}</p>
                                <p><strong>Duration:</strong> ${movie.formattedDuration}</p>
                                <p><strong>Rating:</strong> ${movie.rating}</p>
                                <p><strong>Release Date:</strong> ${new Date(movie.releaseDate).toLocaleDateString()}</p>
                                <p><strong>Ticket Price:</strong> ₹${movie.price}</p>
                                <a href="http://localhost:3000/movies/${movie._id}" class="cta-button">Book Now!</a>
                            </div>
                        </div>
                        
                        <p>Don't miss out - book your tickets today!</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2025 Movie Booking System | This is an automated email</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const mailOptions = {
            from: `"Movie Booking System" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `🎬 New Movie: ${movie.title} - Book Now!`,
            html: htmlContent
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ New movie alert sent to ${userEmail}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending new movie alert:', error);
        return false;
    }
};

module.exports = {
    sendBookingConfirmation,
    sendBookingCancellation,
    sendNewMovieAlert
};
