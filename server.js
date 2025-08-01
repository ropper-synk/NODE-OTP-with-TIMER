const express = require("express");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");
const { otpStore, isOTPExpired, cleanExpiredOTPs } = require("./otpStore");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Serve static files from public directory
app.use(express.static('public'));

const PORT = 3000;

// ⚙️ Configure your Gmail credentials here (enable "Less Secure Apps" or use App Password)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "shaikhrahat000@gmail.com",
        pass: "cbew wply fete kddf"
    }
});

// 🔹 API to send OTP
app.post("/send-otp", async (req, res) => {
    const { email } = req.body;

    if (!email) return res.status(400).send("Email is required");

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP with timestamp
    otpStore[email] = {
        otp: otp,
        timestamp: new Date().toISOString()
    };
    console.log(`OTP for ${email} is ${otp}`);

    const mailOptions = {
        from: '"IFTX LLP"<shaikhrahat000@gmail.com>',
        to: email,
        subject: "Your OTP Code",
        text: `Your OTP is: ${otp}`
    };

    try {
        await transporter.sendMail(mailOptions);
        res.send("OTP sent to your Gmail!");
    } catch (error) {
        console.error(error);
        res.status(500).send("Error sending email");
    }
});

// 🔹 API to verify OTP
app.post("/verify-otp", (req, res) => {
    const { email, otp } = req.body;

    if (!otpStore[email]) return res.status(400).send("OTP not sent to this email");
    
    // Check if OTP is expired
    if (isOTPExpired(otpStore[email].timestamp)) {
        delete otpStore[email]; // Clean up expired OTP
        return res.status(400).send("OTP has expired. Please request a new one.");
    }
    
    if (otpStore[email].otp !== otp) return res.status(400).send("Invalid OTP");

    delete otpStore[email]; // Clear OTP after verification
    res.send("Email verified successfully!");
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// Clean up expired OTPs every minute
setInterval(cleanExpiredOTPs, 60000);

// 🔹 API to get remaining time for OTP
app.post("/otp-time-remaining", (req, res) => {
    const { email } = req.body;
    
    if (!otpStore[email]) {
        return res.status(400).json({ error: "OTP not found" });
    }
    
    const currentTime = Date.now();
    const otpTime = new Date(otpStore[email].timestamp).getTime();
    const fiveMinutesInMs = 5 * 60 * 1000;
    const timeElapsed = currentTime - otpTime;
    const timeRemaining = Math.max(0, fiveMinutesInMs - timeElapsed);
    
    res.json({ 
        timeRemaining: Math.ceil(timeRemaining / 1000), // seconds remaining
        isExpired: timeRemaining <= 0
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Frontend available at http://localhost:${PORT}`);
});
