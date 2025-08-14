const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const path = require('path');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// In-memory store for OTP (replace with a proper database in production)
let otpStore = new Map();

// Generate OTP
function generateOTP() {
    return crypto.randomInt(100000, 999999).toString();
}

// Send OTP via email function
async function sendOTP(email, otp) {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your OTP for Banking Login',
        text: `Your OTP is: ${otp}. It will expire in 5 minutes.`
    };

    await transporter.sendMail(mailOptions);
}

// Add logging middleware for debugging
app.use('/send-otp', (req, res, next) => {
    console.log(`Received ${req.method} request to /send-otp`);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    next();
});

// Send OTP via email
app.post('/send-otp', async (req, res) => {
    const { custid, password } = req.body;

    if (!custid || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Customer ID and password are required.' 
        });
    }

    try {
        console.log(`Requesting user data for custid: ${custid}`);
        
        const userId = parseInt(custid);
        if (isNaN(userId)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Customer ID must be a valid number.' 
            });
        }

        const response = await axios.get(`http://localhost:8069/login/${userId}`, {
            timeout: 10000,
            headers: { 'Content-Type': 'application/json' }
        });

        console.log('Backend response:', response.data);
        const userData = response.data;

        if (!userData || Object.keys(userData).length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Customer not found.' 
            });
        }

        if (userData.loginPassword !== password) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid customer ID or password.' 
            });
        }

        const email = 'khushi.djsr@gmail.com'; // Hardcoded; update with backend email if available
        if (!email) {
            return res.status(400).json({ 
                success: false, 
                message: 'No email found for this customer. Contact support.' 
            });
        }

        const newOTP = generateOTP();
        otpStore.set(custid, { 
            otp: newOTP, 
            expiry: Date.now() + 5 * 60 * 1000,
            userData: userData
        });
        
        console.log(`Sending OTP to ${email}`);
        await sendOTP(email, newOTP);
        
        res.json({ 
            success: true, 
            message: 'OTP sent to your email. Please check and enter it.' 
        });

    } catch (error) {
        console.error('Error in /send-otp:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({ 
                success: false, 
                message: 'Backend server is not available. Please try again later.' 
            });
        }
        
        if (error.response?.status === 404) {
            return res.status(404).json({ 
                success: false, 
                message: 'Customer not found.' 
            });
        }
        
        if (error.response?.status >= 400 && error.response?.status < 500) {
            return res.status(error.response.status).json({ 
                success: false, 
                message: 'Invalid customer ID.' 
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.' 
        });
    }
});

// Handle other HTTP methods for /send-otp
app.use('/send-otp', (req, res) => {
    if (req.method === 'GET') {
        console.log('GET request received to /send-otp - this should not happen');
    } else {
        console.log(`${req.method} request received to /send-otp - only POST allowed`);
    }
    
    res.status(405).json({ 
        success: false, 
        message: `Method ${req.method} Not Allowed. Only POST requests are accepted for /send-otp.` 
    });
});

// Login route
app.post('/login', async (req, res) => {
    const { custid, password, otp } = req.body;

    if (!custid || !password || !otp) {
        return res.status(400).send('All fields are required.');
    }

    try {
        console.log(`Validating login for custid: ${custid}`);
        
        const otpData = otpStore.get(custid);
        if (!otpData) {
            return res.status(400).send('No OTP found. Please request a new OTP.');
        }

        if (otpData.otp !== otp) {
            return res.status(400).send('Invalid OTP. Please check and try again.');
        }

        if (Date.now() > otpData.expiry) {
            otpStore.delete(custid);
            return res.status(400).send('OTP has expired. Please request a new one.');
        }

        const userData = otpData.userData;
        if (userData.loginPassword !== password) {
            otpStore.delete(custid);
            return res.status(401).send('Invalid credentials.');
        }
        
        otpStore.delete(custid);
        res.redirect(`/dashboard?custid=${encodeURIComponent(custid)}&user=${encodeURIComponent(JSON.stringify(userData))}`);
    } catch (error) {
        console.error('Error in /login:', error.message, error.stack);
        res.status(500).send('Server error. Please try again later.');
    }
});

// Dashboard route
app.get('/dashboard', (req, res) => {
    const custid = req.query.custid;
    let user = null;
    if (req.query.user) {
        try {
            user = JSON.parse(decodeURIComponent(req.query.user));
        } catch (e) {
            console.error('Error parsing user data:', e);
            user = { username: 'Not available' }; // Fallback
        }
    }
    if (!custid) {
        return res.redirect('/');
    }
    res.render('dashboard', { custid, user });
});

// Send bank statement route
app.post('/send-statement', async (req, res) => {
    const { custid, recipient, subject, message, user: userStr } = req.body;
    let user = { username: 'Not available' }; // Default fallback

    if (!custid || !recipient || !subject || !message) {
        return res.status(400).send('All fields are required.');
    }

    // Parse user data from hidden input
    if (userStr) {
        try {
            user = JSON.parse(decodeURIComponent(userStr));
        } catch (e) {
            console.error('Error parsing user from form:', e);
        }
    }

    try {
        // Generate HTML statement
        const statementHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Account Summary Statement</title>
    <style type="text/css">
        body {
            font-family: Arial, Helvetica, sans-serif;
            background-color: #f4f7fa;
            margin: 0;
            padding: 0;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            background-color: #1e3c72;
            color: #ffffff;
            text-align: center;
            padding: 20px;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .content {
            padding: 20px;
        }
        .account-details {
            margin-bottom: 20px;
        }
        .account-details p {
            margin: 5px 0;
            font-size: 14px;
        }
        .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .table th, .table td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #eee;
            font-size: 14px;
        }
        .table th {
            background-color: #f8f9fa;
            color: #1e3c72;
        }
        .table tr:hover {
            background-color: #f1f1f1;
        }
        .footer {
            text-align: center;
            padding: 10px;
            background-color: #f8f9fa;
            color: #666;
            font-size: 12px;
        }
        .highlight {
            color: #2a5298;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Banking Account Summary</h1>
        </div>
        <div class="content">
            <div class="account-details">
                <p><strong>Customer ID:</strong> <span class="highlight">${custid}</span></p>
                <p><strong>Account Holder:</strong> <span class="highlight">${user.username || 'Not available'}</span></p>
                <p><strong>Statement Date:</strong> <span class="highlight">${new Date().toLocaleDateString()}</span></p>
                <p><strong>Current Balance:</strong> <span class="highlight">$1,000.00</span></p>
            </div>
            <table class="table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th>Type</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>July 20, 2025</td>
                        <td>Salary Deposit</td>
                        <td>$1,200.00</td>
                        <td>Credit</td>
                    </tr>
                    <tr>
                        <td>July 21, 2025</td>
                        <td>Grocery Purchase</td>
                        <td>$150.00</td>
                        <td>Debit</td>
                    </tr>
                    <tr>
                        <td>July 22, 2025</td>
                        <td>Online Payment</td>
                        <td>$50.00</td>
                        <td>Debit</td>
                    </tr>
                </tbody>
            </table>
            <p class="highlight">Thank you for banking with us!</p>
        </div>
        <div class="footer">
            <p>© 2025 Banking Services. All rights reserved.</p>
            <p>Contact us at: support@bankingservices.com</p>
        </div>
    </div>
</body>
</html>`;
        console.log('Generated statement HTML:', statementHtml);

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: recipient,
            subject: subject,
            html: `${message}<br><br>${statementHtml}`
        };

        console.log('Sending email with options:', mailOptions);
        await transporter.sendMail(mailOptions);
        res.send('Bank statement sent successfully!');
    } catch (error) {
        console.error('Error sending statement:', error);
        res.status(500).send('Error in sending bank statement. Please try again later.');
    }
});

// Email sending route (for testing)
app.get('/test-email', async (req, res) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: 'khushi.djsr@gmail.com',
            subject: 'Test Email',
            text: 'This is a test email sent at 05:10 PM IST on July 22, 2025.'
        });
        res.send('Test email sent successfully!');
    } catch (error) {
        console.error('Test email error:', error);
        res.status(500).send('Failed to send test email: ' + error.message);
    }
});

app.get('/', (req, res) => {
    res.render('home', { showEmailForm: false });
});

app.listen(PORT, () => {
    console.log(`App is running on port ${PORT}`);
});