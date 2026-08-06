const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const BASE_URL = 'https://api-service.tomoro-coffee.id';
const TOKEN_PATH = path.join(__dirname, 'tomoro_accounts.json');
const DEFAULT_REFERRAL_CODE = "0M898G";

// Storage Helpers
function getAccounts() {
    try {
        if (!fs.existsSync(TOKEN_PATH)) {
            const oldPath = path.join(__dirname, 'tomoro_account.json');
            if (fs.existsSync(oldPath)) {
                const oldData = JSON.parse(fs.readFileSync(oldPath, 'utf8'));
                const initialList = [oldData];
                fs.writeFileSync(TOKEN_PATH, JSON.stringify(initialList, null, 2));
                return initialList;
            }
            return [];
        }
        const data = fs.readFileSync(TOKEN_PATH, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        console.error("Error reading accounts file:", e.message);
        return [];
    }
}

function saveAccount(account) {
    try {
        const accounts = getAccounts();
        const existingIndex = accounts.findIndex(a => a.phone === account.phone);
        const updatedAccount = {
            ...account,
            updatedAt: new Date().toISOString()
        };
        if (existingIndex >= 0) {
            accounts[existingIndex] = updatedAccount;
        } else {
            accounts.unshift(updatedAccount);
        }
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(accounts, null, 2));
        return accounts;
    } catch (e) {
        console.error("Error saving account:", e.message);
        throw e;
    }
}

function removeAccount(phone) {
    try {
        let accounts = getAccounts();
        accounts = accounts.filter(a => a.phone !== phone);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(accounts, null, 2));
        return accounts;
    } catch (e) {
        console.error("Error removing account:", e.message);
        throw e;
    }
}

// Headers Generator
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
        "User-Agent": `TomoroCoffee/3.5.1 (iPhone; iOS 18.1; Scale/3.00)`,
        "wToken": generateWToken(),
        "timeZone": "Asia/Jakarta",
        "appChannel": "ios"
    };
}

function generateWToken() {
    return "0003_9A7233690F306844AE241043BE42B46ACBD68C5FD5F18F593D69CC3BF36E6664B717983ACF9ACD38DEFE9A4C85B7221D8C753D51CD7Ah3IKixmFFK+dotouyH8ma5ZEMOPps44MnzrE5pFKRz/Wb97V3+MpKV1EHH/FTEp4kcnhvq6F61q3BJm8vuLgl2VKoFZjtpr9K8TwMXmEaHtdX8VexBmN2mdJrU2GcrxNSaLqC++Czaw7TkZAfPIdV47fvJcF49YrjP+cvr+YSPQxxY3FPe9yAvPc5JcooQUxhr+CRzKQJGkWTzFISzsG5cR57JASqsTy12+c9UGBuRrZeAPKCz+WrTkMtZrTse3VrdS605RW+l9s9R/9sSJEKeOdTc+tm3Kok1JSh7BqA+kidzoPG/GskjAz4xsP2iF3B1yMlMGHg8IGwpEta7BKOX1acnj3TEVtgg0koHmO9qRdm3cioKupLLT7WLZ4D2Q23RRSCOZcu4MgKqT4TBacXOvr3YCiY4DmGw9kmhC3RtGdc5wKOuXasxqU6Ni4/WhceP5qINa+A8XgC0iDOe2g3w==_fHx8";
}

function md5(text) {
    return crypto.createHash('md5').update(text).digest('hex');
}

function generateRandomEmail(phone) {
    const cleanPhone = phone.replace(/\D/g, '');
    const suffix = cleanPhone.length >= 6 ? cleanPhone.slice(-6) : Math.floor(100000 + Math.random() * 900000);
    const domain = ['gmail.com', 'yahoo.com', 'outlook.com'][Math.floor(Math.random() * 3)];
    return `user${suffix}@${domain}`;
}

function generateRandomBirth() {
    const year = 1990 + Math.floor(Math.random() * 15);
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// HTTPS Proxy Request Helper
function makeTomoroRequest(path, method = 'GET', data = null, token = "") {
    return new Promise(async (resolve, reject) => {
        // Delay simulation (800-1400ms)
        const delay = Math.floor(Math.random() * 600) + 800;
        await new Promise(r => setTimeout(r, delay));

        const targetUrl = new URL(path, BASE_URL);
        const postData = data ? JSON.stringify(data) : null;

        const options = {
            hostname: targetUrl.hostname,
            port: 443,
            path: targetUrl.pathname + targetUrl.search,
            method: method,
            headers: generateHeaders(token)
        };

        if (postData && (method === 'POST' || method === 'PUT')) {
            options.headers['Content-Length'] = Buffer.byteLength(postData);
        }

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: { raw: body } });
                }
            });
        });

        req.on('error', (err) => {
            reject(err);
        });

        if (postData && (method === 'POST' || method === 'PUT')) {
            req.write(postData);
        }
        req.end();
    });
}

// Static File Server Helper
function serveStaticFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('File Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        }
    });
}

// Request Handler
const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;

    // Helper to read JSON request body
    const getRequestBody = () => {
        return new Promise((resolve) => {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', () => {
                try {
                    resolve(JSON.parse(body || '{}'));
                } catch (e) {
                    resolve({});
                }
            });
        });
    };

    // Routing
    if (pathname === '/' || pathname === '/index.html') {
        return serveStaticFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
    }
    if (pathname === '/styles.css') {
        return serveStaticFile(res, path.join(__dirname, 'public', 'styles.css'), 'text/css');
    }
    if (pathname === '/app.js') {
        return serveStaticFile(res, path.join(__dirname, 'public', 'app.js'), 'application/javascript');
    }

    // API Routes
    if (pathname === '/api/config' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
            referralCode: DEFAULT_REFERRAL_CODE,
            baseUrl: BASE_URL,
            status: "ONLINE",
            version: "3.5.1-Web"
        }));
    }

    if (pathname === '/api/send-otp' && req.method === 'POST') {
        getRequestBody().then(async (body) => {
            let { phone, channel } = body;
            if (!phone) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, message: "Nomor HP wajib diisi" }));
            }
            phone = phone.replace(/\D/g, '');
            if (!phone.startsWith('08')) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, message: "Nomor HP harus diawali dengan 08" }));
            }

            const verifyChannel = channel === 'WHATSAPP' ? 'WHATSAPP' : 'SMS';
            const apiPath = `/portal/app/member/sendMessage?areaCode=62&phone=${phone}&verifyChannel=${verifyChannel}`;

            try {
                console.log(`[API Proxy] Sending ${verifyChannel} OTP to ${phone}...`);
                const response = await makeTomoroRequest(apiPath, 'GET');
                const data = response.data;

                res.writeHead(200, { 'Content-Type': 'application/json' });
                if (data.code === 0) {
                    res.end(JSON.stringify({
                        success: true,
                        message: `OTP berhasil dikirim via ${verifyChannel}`,
                        data: data.data,
                        raw: data
                    }));
                } else {
                    res.end(JSON.stringify({
                        success: false,
                        message: data.msg || data.message || "Gagal mengirim OTP",
                        raw: data
                    }));
                }
            } catch (e) {
                console.error("[OTP Error]", e.message);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: false,
                    message: "Terjadi kesalahan server saat kirim OTP",
                    error: e.message
                }));
            }
        });
        return;
    }

    if (pathname === '/api/verify-otp' && req.method === 'POST') {
        getRequestBody().then(async (body) => {
            let { phone, code } = body;
            if (!phone || !code) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, message: "Nomor HP dan kode OTP wajib diisi" }));
            }
            phone = phone.replace(/\D/g, '');

            try {
                console.log(`[API Proxy] Verifying OTP ${code} for ${phone}...`);
                const response = await makeTomoroRequest('/portal/app/member/v2/verifySms', 'POST', {
                    phoneArea: "62",
                    phone,
                    verifyCode: code
                });
                const data = response.data;

                res.writeHead(200, { 'Content-Type': 'application/json' });
                if (data.code === 0) {
                    res.end(JSON.stringify({
                        success: true,
                        message: "OTP Berhasil Diverifikasi!",
                        raw: data
                    }));
                } else {
                    res.end(JSON.stringify({
                        success: false,
                        message: data.msg || "Kode OTP tidak valid atau kadaluarsa",
                        raw: data
                    }));
                }
            } catch (e) {
                console.error("[Verify Error]", e.message);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: "Terjadi kesalahan saat verifikasi OTP", error: e.message }));
            }
        });
        return;
    }

    if (pathname === '/api/register' && req.method === 'POST') {
        getRequestBody().then(async (body) => {
            let { phone, otpCode, email, birth, pin, nickname, invitationCode } = body;
            if (!phone || !otpCode) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, message: "Nomor HP dan OTP wajib diisi" }));
            }
            phone = phone.replace(/\D/g, '');
            pin = pin || "112233";
            email = email || generateRandomEmail(phone);
            birth = birth || generateRandomBirth();
            nickname = nickname || `user${phone.slice(-4)}`;
            invitationCode = invitationCode || DEFAULT_REFERRAL_CODE;

            const payload = {
                type: 2,
                gender: 1,
                phoneArea: "62",
                email,
                invitationCode,
                nickname,
                password: md5(pin),
                birth,
                phoneVerifyCode: otpCode,
                phone
            };

            try {
                console.log(`[API Proxy] Registering ${phone} with referral ${invitationCode}...`);
                const response = await makeTomoroRequest('/portal/app/member/v2/register', 'POST', payload);
                const data = response.data;

                res.writeHead(200, { 'Content-Type': 'application/json' });
                if (data.code === 0 && data.data?.token) {
                    const savedData = {
                        phone,
                        nickname,
                        email,
                        birth,
                        pin,
                        referralCode: invitationCode,
                        token: data.data.token,
                        registeredAt: new Date().toISOString()
                    };
                    const allAccounts = saveAccount(savedData);

                    res.end(JSON.stringify({
                        success: true,
                        message: "AKUN BERHASIL DIBUAT!",
                        account: savedData,
                        totalAccounts: allAccounts.length,
                        raw: data
                    }));
                } else {
                    res.end(JSON.stringify({
                        success: false,
                        message: data.msg || "Registrasi Gagal",
                        raw: data
                    }));
                }
            } catch (e) {
                console.error("[Register Error]", e.message);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: "Gagal registrasi akun", error: e.message }));
            }
        });
        return;
    }

    if (pathname === '/api/accounts' && req.method === 'GET') {
        const accounts = getAccounts();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
            success: true,
            count: accounts.length,
            accounts
        }));
    }

    if (pathname.startsWith('/api/accounts/') && req.method === 'DELETE') {
        const phone = pathname.replace('/api/accounts/', '');
        const accounts = removeAccount(phone);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
            success: true,
            message: `Akun ${phone} telah dihapus`,
            accounts
        }));
    }

    if (pathname === '/api/check-token' && req.method === 'POST') {
        getRequestBody().then(async (body) => {
            const { token } = body;
            if (!token) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, message: "Token required" }));
            }
            try {
                const response = await makeTomoroRequest('/portal/app/member/getMemberInfo', 'GET', null, token);
                const data = response.data;
                res.writeHead(200, { 'Content-Type': 'application/json' });
                if (data.code === 0) {
                    res.end(JSON.stringify({
                        success: true,
                        valid: true,
                        info: data.data,
                        message: "Token Aktif & Valid!"
                    }));
                } else {
                    res.end(JSON.stringify({
                        success: true,
                        valid: false,
                        message: data.msg || "Token Kadaluarsa / Tidak Valid",
                        raw: data
                    }));
                }
            } catch (e) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    valid: false,
                    message: "Error saat tes token",
                    error: e.message
                }));
            }
        });
        return;
    }

    // Default 404
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: "Endpoint Not Found" }));
});

server.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`☕ TOMORO COFFEE WEB APPLICATION ONLINE`);
    console.log(`🌐 Server running at: http://localhost:${PORT}`);
    console.log(`==================================================\n`);
});
