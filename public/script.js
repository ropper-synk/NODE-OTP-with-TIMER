class OTPAuthentication {
    constructor() {
        this.currentEmail = '';
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Steps
        this.emailStep = document.getElementById('email-step');
        this.otpStep = document.getElementById('otp-step');
        this.successStep = document.getElementById('success-step');
        
        // Inputs
        this.emailInput = document.getElementById('email');
        this.otpInput = document.getElementById('otp');
        
        // Buttons
        this.sendOtpBtn = document.getElementById('send-otp-btn');
        this.verifyOtpBtn = document.getElementById('verify-otp-btn');
        this.resendOtpBtn = document.getElementById('resend-otp-btn');
        this.startOverBtn = document.getElementById('start-over-btn');
        
        // Display elements
        this.userEmailSpan = document.getElementById('user-email');
        this.errorMessage = document.getElementById('error-message');
        this.timerContainer = document.getElementById('timer-container');
        this.timerDisplay = document.getElementById('timer-display');
        
        // Timer variables
        this.timerInterval = null;
        this.otpStartTime = null;
    }

    bindEvents() {
        this.sendOtpBtn.addEventListener('click', () => this.sendOTP());
        this.verifyOtpBtn.addEventListener('click', () => this.verifyOTP());
        this.resendOtpBtn.addEventListener('click', () => this.sendOTP());
        this.startOverBtn.addEventListener('click', () => this.resetForm());
        
        // Enter key support
        this.emailInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendOTP();
        });
        
        this.otpInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.verifyOTP();
        });
        
        // OTP input validation - only numbers
        this.otpInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
    }

    showStep(stepElement) {
        // Hide all steps
        [this.emailStep, this.otpStep, this.successStep].forEach(step => {
            step.classList.remove('active');
        });
        
        // Show target step
        stepElement.classList.add('active');
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.style.display = 'block';
        
        // Auto-hide error after 5 seconds
        setTimeout(() => {
            this.errorMessage.style.display = 'none';
        }, 5000);
    }

    hideError() {
        this.errorMessage.style.display = 'none';
    }

    setButtonLoading(button, isLoading) {
        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    async sendOTP() {
        const email = this.emailInput.value.trim();
        
        if (!email) {
            this.showError('Please enter your email address');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        this.hideError();
        this.setButtonLoading(this.sendOtpBtn, true);

        try {
            const response = await fetch('/send-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            const result = await response.text();

            if (response.ok) {
                this.currentEmail = email;
                this.userEmailSpan.textContent = email;
                this.showStep(this.otpStep);
                this.otpInput.focus();
                this.startTimer(); // Start the 5-minute timer
                console.log(`OTP sent successfully to ${email}`);
            } else {
                this.showError(result || 'Failed to send OTP. Please try again.');
            }
        } catch (error) {
            console.error('Error sending OTP:', error);
            this.showError('Network error. Please check your connection and try again.');
        } finally {
            this.setButtonLoading(this.sendOtpBtn, false);
        }
    }

    async verifyOTP() {
        const otp = this.otpInput.value.trim();
        
        if (!otp) {
            this.showError('Please enter the OTP');
            return;
        }
        
        if (otp.length !== 6) {
            this.showError('Please enter a 6-digit OTP');
            return;
        }

        this.hideError();
        this.setButtonLoading(this.verifyOtpBtn, true);

        try {
            const response = await fetch('/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    email: this.currentEmail, 
                    otp: otp 
                })
            });

            const result = await response.text();

            if (response.ok) {
                this.stopTimer(); // Stop timer on successful verification
                this.showStep(this.successStep);
                console.log(`Welcome user! Authentication successful for ${this.currentEmail}`);
                console.log('OTP verification completed successfully');
            } else {
                this.showError(result || 'Invalid OTP. Please try again.');
                this.otpInput.focus();
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            this.showError('Network error. Please check your connection and try again.');
        } finally {
            this.setButtonLoading(this.verifyOtpBtn, false);
        }
    }

    resetForm() {
        this.currentEmail = '';
        this.emailInput.value = '';
        this.otpInput.value = '';
        this.hideError();
        this.stopTimer(); // Stop the timer when resetting
        this.showStep(this.emailStep);
        this.emailInput.focus();
    }

    startTimer() {
        this.otpStartTime = Date.now();
        this.timerContainer.style.display = 'block';
        this.updateTimer();
        
        this.timerInterval = setInterval(() => {
            this.updateTimer();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        this.timerContainer.style.display = 'none';
        this.timerDisplay.textContent = '05:00';
        this.timerDisplay.classList.remove('timer-warning');
    }

    updateTimer() {
        if (!this.otpStartTime) return;
        
        const currentTime = Date.now();
        const elapsedTime = currentTime - this.otpStartTime;
        const totalTime = 5 * 60 * 1000; // 5 minutes in milliseconds
        const remainingTime = Math.max(0, totalTime - elapsedTime);
        
        const minutes = Math.floor(remainingTime / 60000);
        const seconds = Math.floor((remainingTime % 60000) / 1000);
        
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        this.timerDisplay.textContent = timeString;
        
        // Add warning class when less than 1 minute remaining
        if (remainingTime <= 60000) {
            this.timerDisplay.classList.add('timer-warning');
        } else {
            this.timerDisplay.classList.remove('timer-warning');
        }
        
        // Stop timer when expired
        if (remainingTime <= 0) {
            this.stopTimer();
            this.showError('OTP has expired. Please request a new one.');
            this.showStep(this.emailStep);
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new OTPAuthentication();
    console.log('OTP Authentication system initialized');
}); 