module.exports.otpStore = {};

// Helper function to check if OTP is expired (5 minutes)
module.exports.isOTPExpired = (timestamp) => {
    const currentTime = Date.now();
    const otpTime = new Date(timestamp).getTime();
    const fiveMinutesInMs = 5 * 60 * 1000; // 5 minutes in milliseconds
    return (currentTime - otpTime) > fiveMinutesInMs;
};

// Helper function to clean expired OTPs
module.exports.cleanExpiredOTPs = () => {
    const currentTime = Date.now();
    const fiveMinutesInMs = 5 * 60 * 1000;
    
    Object.keys(module.exports.otpStore).forEach(email => {
        const otpData = module.exports.otpStore[email];
        if ((currentTime - otpData.timestamp) > fiveMinutesInMs) {
            delete module.exports.otpStore[email];
        }
    });
};
