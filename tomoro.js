/**
 * TOMORO COFFEE - Backend Functions
 * File ini berisi fungsi-fungsi untuk backend (Node.js)
 */

const axios = require('axios');
const crypto = require('crypto');

// ==================== CONFIG ====================
const BASE_URL = 'https://api-service.tomoro-coffee.id';
const REFERRAL_CODE = "0M898G";

// ==================== UTILITY ====================
function md5(text) {
    return crypto.createHash('md5').update(text).digest('hex');
}

function generateHeaders(token = "") {
    const revisions = ["3.4.1", "3.5.0", "3.5.1"];
    const devices = [
        "5FAE3B0D-7DA9-4FBB-B820-3A281E3F2930",
        "8C4B3A2D-1E9F-4C7A-B825-6D3F2E1A5B9C",
        "A8F7D2E1-9B3C-4D5E-8F2A-1C6B7D9E0F3A"
    ];

    return {
        "ucde": "t698",
        "Accept": "application/json, text/plain, */*",
        "appLanguage": "in",
        "longitude": "106.8456",
        "revision": revisions[Math.floor(Math.random() * revisions.length)],
        "latitude": "-6.2088",
        "countryCode": "id",
        "deviceCode": devices[Math.floor(Math.random() * devices.length)],
        "Accept-Language": "id-ID;q=1.0",
        "token": token,
        "Content-Type": "application/json",
        "User-Agent": "TomoroCoffee/3.5.1 (iPhone; iOS 18.1; Scale/3.00)",
        "wToken": generateWToken(),
        "timeZone": "Asia/Jakarta",
        "appChannel": "ios"
    };
}

function generateWToken() {
    return "0003_9A7233690F306844AE241043BE42B46ACBD68C5FD5F18F593D69CC3BF36E6664B717983ACF9ACD38DEFE9A4C85B7221D8C753D51CD7Ah3IKixmFFK+dotouyH8ma5ZEMOPps44MnzrE5pFKRz/Wb97V3+MpKV1EHH/FTEp4kcnhvq6F61q3BJm8vuLgl2VKoFZjtpr9K8TwMXmEaHtdX8VexBmN2mdJrU2GcrxNSaLqC++Czaw7TkZAfPIdV47fvJcF49YrjP+cvr+YSPQxxY3FPe9yAvPc5JcooQUxhr+CRzKQJGkWTzFISzsG5cR57JASqsTy12+c9UGBuRrZeAPKCz+WrTkMtZrTse3VrdS605RW+l9s9R/9sSJEKeOdTc+tm3Kok1JSh7BqA+kidzoPG/GskjAz4xsP2iF3B1yMlMGHg8IGwpEta7BKOX1acnj3TEVtgg0koHmO9qRdm3cioKupLLT7WLZ4D2Q23RRSCOZcu4MgKqT4TBacXOvr3YCiY4DmGw9kmhC3RtGdc5wKOuXasxqU6Ni4/WhceP5qINa+A8XgC0iDOe2g3w==_fHx8";
}

function generateRandomEmail(phone) {
    const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'protonmail.com'];
    return `user${phone.slice(-6)}_${Date.now().toString(36).slice(-4)}@${domains[Math.floor(Math.random() * domains.length)]}`;
}

function generateRandomBirth() {
    const year = 1990 + Math.floor(Math.random() * 15);
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function generateRandomNickname(phone) {
    const prefixes = ['coffee', 'tomoro', 'user', 'barista', 'brew', 'aroma', 'latte', 'mocha'];
    return `${prefixes[Math.floor(Math.random() * prefixes.length)]}${phone.slice(-4)}`;
}

// ==================== API FUNCTIONS ====================
async function sendOTP(phone, channel = 'SMS') {
    // Implementasi send OTP
    console.log(`Mengirim OTP via ${channel} ke ${phone}`);
    return { success: true, code: 0, message: 'OTP sent' };
}

async function verifyOTP(phone, code) {
    // Implementasi verify OTP
    console.log(`Verifikasi OTP untuk ${phone}`);
    return { success: true, code: 0, message: 'OTP verified' };
}

async function registerAccount(phone, otpCode, email, birth, pin, nickname) {
    // Implementasi register
    console.log(`Register akun ${nickname}`);
    return { 
        success: true, 
        code: 0, 
        message: 'Register success',
        data: { token: 'sim_' + Date.now().toString(36) }
    };
}

// ==================== EXPORTS ====================
module.exports = {
    sendOTP,
    verifyOTP,
    registerAccount,
    generateRandomEmail,
    generateRandomBirth,
    generateRandomNickname,
    generateHeaders,
    REFERRAL_CODE
};
