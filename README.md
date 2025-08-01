# OTP Authentication System

A complete OTP (One-Time Password) authentication system with a beautiful frontend interface and Node.js backend.

## Features

- ✨ **Modern UI**: Beautiful, responsive design with smooth animations
- 🔐 **Secure OTP**: 6-digit random OTP generation and verification
- 📧 **Email Integration**: Automatic OTP delivery via Gmail
- 🎯 **User-Friendly**: Step-by-step authentication flow
- 📱 **Mobile Responsive**: Works perfectly on all devices
- ⚡ **Real-time Feedback**: Loading states and error handling

## How It Works

1. **Email Input**: User enters their email address
2. **OTP Generation**: Server generates a 6-digit random OTP
3. **Email Delivery**: OTP is sent to user's email via Gmail
4. **OTP Verification**: User enters the received OTP
5. **Authentication**: Server verifies OTP and logs "Welcome user" to console
6. **Success**: User sees success message with animated checkmark

## Setup Instructions

### Prerequisites
- Node.js installed
- Gmail account with App Password enabled

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Gmail credentials** in `server.js`:
   ```javascript
   const transporter = nodemailer.createTransport({
       service: "gmail",
       auth: {
           user: "your-email@gmail.com",
           pass: "your-app-password"
       }
   });
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Access the application**:
   - Open your browser and go to `http://localhost:3000`
   - The frontend will be automatically served

## Gmail Setup

To use Gmail for sending OTP emails:

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Use this app password in the server configuration

## API Endpoints

- `POST /send-otp` - Send OTP to email
  - Body: `{ "email": "user@example.com" }`
  
- `POST /verify-otp` - Verify OTP
  - Body: `{ "email": "user@example.com", "otp": "123456" }`

## File Structure

```
SendMail/
├── server.js          # Main server file with API endpoints
├── otpStore.js        # In-memory OTP storage
├── package.json       # Dependencies and scripts
├── public/            # Frontend files
│   ├── index.html     # Main HTML page
│   ├── styles.css     # Modern CSS styling
│   └── script.js      # Frontend JavaScript logic
└── README.md          # This file
```

## Console Output

When OTP verification is successful, you'll see:
```
Welcome user! Authentication successful for user@example.com
OTP verification completed successfully
```

## Security Features

- OTP is automatically cleared after successful verification
- Email validation on frontend and backend
- OTP input restricted to numbers only
- Rate limiting through button states
- Error handling for network issues

## Customization

- **Styling**: Modify `public/styles.css` for custom colors and design
- **Email Template**: Update the email content in `server.js`
- **OTP Length**: Change the OTP generation logic in `server.js`
- **Port**: Modify the `PORT` constant in `server.js`

## Troubleshooting

- **Email not received**: Check Gmail credentials and spam folder
- **Server won't start**: Ensure port 3000 is not in use
- **Frontend not loading**: Check if `public` folder exists with all files

## Technologies Used

- **Backend**: Node.js, Express.js, Nodemailer
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Email**: Gmail SMTP
- **Styling**: Custom CSS with animations and responsive design 