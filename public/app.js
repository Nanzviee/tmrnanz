document.addEventListener('DOMContentLoaded', () => {
    // State management
    let state = {
        phone: '',
        channel: 'SMS',
        referralCode: '0M898G',
        email: '',
        nickname: '',
        birth: '',
        pin: '112233',
        registeredAccounts: [],
        currentTab: 'register-tab',
        createdAccount: null
    };

    // DOM Elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const toastContainer = document.getElementById('toast-container');
    const consoleOutput = document.getElementById('console-output');

    // Registration Form Elements
    const phoneInput = document.getElementById('phone-input');
    const referralInput = document.getElementById('referral-input');
    const channelOptions = document.querySelectorAll('input[name="otp-channel"]');
    const btnSendOtp = document.getElementById('btn-send-otp');
    const formSendOtp = document.getElementById('form-send-otp');
    const formVerifyOtp = document.getElementById('form-verify-otp');
    const otpCodeInput = document.getElementById('otp-code-input');
    const btnRegister = document.getElementById('btn-register');
    const btnBackStep1 = document.getElementById('btn-back-step1');
    const btnResendOtp = document.getElementById('btn-resend-otp');
    const step3Success = document.getElementById('step-3-success');

    // Metadata Preview Elements
    const previewEmail = document.getElementById('preview-email');
    const previewNickname = document.getElementById('preview-nickname');
    const previewBirth = document.getElementById('preview-birth');
    const previewPin = document.getElementById('preview-pin');
    const previewReferral = document.getElementById('preview-referral');

    // Accounts Tab Elements
    const accountsTableBody = document.getElementById('accounts-table-body');
    const accountsCountBadge = document.getElementById('accounts-count-badge');
    const accountSearchInput = document.getElementById('account-search');
    const btnRefreshAccounts = document.getElementById('btn-refresh-accounts');
    const btnExportJson = document.getElementById('btn-export-json');

    // Console Elements
    const btnClearConsole = document.getElementById('btn-clear-console');

    // ==============================================
    // INITIALIZATION
    // ==============================================
    initApp();

    function initApp() {
        setupTabs();
        setupInputListeners();
        setupFormHandlers();
        loadSavedAccounts();
        fetchConfig();
        generateRandomMetadata('');
    }

    // ==============================================
    // LOGGING & TOASTS
    // ==============================================
    function logToConsole(message, type = 'info') {
        const time = new Date().toLocaleTimeString('id-ID');
        const logLine = document.createElement('div');
        logLine.className = `log-line log-${type}`;
        logLine.textContent = `[${time}] ${message}`;
        consoleOutput.appendChild(logLine);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // ==============================================
    // TABS MANAGEMENT
    // ==============================================
    function setupTabs() {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.getAttribute('data-tab');
                
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                document.getElementById(targetTab).classList.add('active');
                state.currentTab = targetTab;

                if (targetTab === 'accounts-tab') {
                    loadSavedAccounts();
                }
            });
        });
    }

    // ==============================================
    // INPUT LISTENERS & PREVIEW
    // ==============================================
    function setupInputListeners() {
        phoneInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            state.phone = val;
            generateRandomMetadata(val);
        });

        referralInput.addEventListener('input', (e) => {
            state.referralCode = e.target.value.trim() || '0M898G';
            previewReferral.textContent = state.referralCode;
        });

        channelOptions.forEach(opt => {
            opt.addEventListener('change', (e) => {
                document.querySelectorAll('.channel-option').forEach(el => el.classList.remove('active'));
                e.target.closest('.channel-option').classList.add('active');
                state.channel = e.target.value;
            });
        });

        btnClearConsole.addEventListener('click', () => {
            consoleOutput.innerHTML = '<div class="log-line log-info">[SYSTEM] Console cleared.</div>';
        });

        accountSearchInput.addEventListener('input', (e) => {
            renderAccountsTable(e.target.value.toLowerCase());
        });

        btnRefreshAccounts.addEventListener('click', () => {
            loadSavedAccounts();
            showToast('Daftar akun diperbarui', 'info');
        });

        btnExportJson.addEventListener('click', exportAccountsJson);
    }

    function generateRandomMetadata(phoneNum) {
        const cleanPhone = phoneNum.replace(/\D/g, '');
        const suffix = cleanPhone.length >= 4 ? cleanPhone.slice(-4) : 'XXXX';
        const fullSuffix = cleanPhone.length >= 6 ? cleanPhone.slice(-6) : Math.floor(100000 + Math.random() * 900000);
        
        state.email = `user${fullSuffix}@gmail.com`;
        state.nickname = `user${suffix}`;

        if (!state.birth) {
            const year = 1990 + Math.floor(Math.random() * 15);
            const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
            const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
            state.birth = `${year}-${month}-${day}`;
        }

        previewEmail.textContent = state.email;
        previewNickname.textContent = state.nickname;
        previewBirth.textContent = state.birth;
        previewPin.textContent = state.pin;
        previewReferral.textContent = state.referralCode;
    }

    async function fetchConfig() {
        try {
            const res = await fetch('/api/config');
            const data = await res.json();
            if (data.referralCode) {
                state.referralCode = data.referralCode;
                referralInput.value = data.referralCode;
                previewReferral.textContent = data.referralCode;
            }
        } catch (e) {
            console.error("Config fetch error:", e);
        }
    }

    // ==============================================
    // STEP WIZARD HANDLERS
    // ==============================================
    function setupFormHandlers() {
        // Step 1: Send OTP
        formSendOtp.addEventListener('submit', async (e) => {
            e.preventDefault();
            const phone = phoneInput.value.replace(/\D/g, '');
            if (!phone.startsWith('08')) {
                showToast('Nomor HP harus diawali 08', 'error');
                return;
            }

            state.phone = phone;
            btnSendOtp.disabled = true;
            btnSendOtp.innerHTML = '<span>Mengirim OTP...</span>';

            logToConsole(`Sending OTP request for ${phone} via ${state.channel}...`, 'info');

            try {
                const res = await fetch('/api/send-otp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone, channel: state.channel })
                });

                const data = await res.json();

                if (data.success) {
                    showToast(data.message, 'success');
                    logToConsole(`[SUCCESS] OTP sent to ${phone}: ${data.message}`, 'success');

                    // Move to Step 2
                    document.getElementById('target-phone-display').textContent = phone;
                    document.getElementById('target-channel-display').textContent = state.channel;

                    formSendOtp.classList.add('hidden');
                    formVerifyOtp.classList.remove('hidden');

                    updateStepperUI(2);
                } else {
                    showToast(data.message, 'error');
                    logToConsole(`[FAILED] OTP Request error: ${data.message}`, 'error');
                }
            } catch (err) {
                showToast('Gagal menghubungi server OTP', 'error');
                logToConsole(`[ERROR] Network failure sending OTP: ${err.message}`, 'error');
            } finally {
                btnSendOtp.disabled = false;
                btnSendOtp.innerHTML = `
                    <span>Kirim Kode OTP</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                `;
            }
        });

        // Step 2: Verify & Register
        formVerifyOtp.addEventListener('submit', async (e) => {
            e.preventDefault();
            const otpCode = otpCodeInput.value.trim();

            if (otpCode.length < 4) {
                showToast('Masukkan 6-digit kode OTP!', 'error');
                return;
            }

            btnRegister.disabled = true;
            btnRegister.innerHTML = '<span>Memproses Registrasi...</span>';

            logToConsole(`Verifying OTP ${otpCode} & Registering Account ${state.phone}...`, 'info');

            try {
                // First verify OTP
                const vRes = await fetch('/api/verify-otp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone: state.phone, code: otpCode })
                });
                const vData = await vRes.json();

                if (!vData.success) {
                    showToast(vData.message, 'error');
                    logToConsole(`[FAILED] OTP verification failed: ${vData.message}`, 'error');
                    btnRegister.disabled = false;
                    btnRegister.innerHTML = '<span>Verifikasi & Buat Akun</span>';
                    return;
                }

                logToConsole(`OTP verified successfully! Now registering with referral ${state.referralCode}...`, 'success');

                // Now Register Account
                const rRes = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        phone: state.phone,
                        otpCode,
                        email: state.email,
                        birth: state.birth,
                        pin: state.pin,
                        nickname: state.nickname,
                        invitationCode: state.referralCode
                    })
                });

                const rData = await rRes.json();

                if (rData.success) {
                    showToast("🎉 AKUN BERHASIL DIBUAT!", 'success');
                    logToConsole(`[SUCCESS] Registered account ${state.phone}! Token saved.`, 'success');

                    state.createdAccount = rData.account;

                    // Show Step 3 Success UI
                    document.getElementById('new-account-preview').innerHTML = `
                        <div>📱 Nomor HP: <strong>${rData.account.phone}</strong></div>
                        <div>👤 Nickname: <strong>${rData.account.nickname}</strong></div>
                        <div>📧 Email: <strong>${rData.account.email}</strong></div>
                        <div>🔑 PIN Default: <strong>${rData.account.pin}</strong></div>
                        <div>🎁 Referral: <strong>${rData.account.referralCode}</strong></div>
                        <div style="margin-top: 0.5rem;">🎟️ Token:</div>
                        <div class="token-pill" style="max-width: 100%; word-break: break-all; width: 100%; height: auto; white-space: normal; padding: 0.5rem;">${rData.account.token}</div>
                    `;

                    formVerifyOtp.classList.add('hidden');
                    step3Success.classList.remove('hidden');
                    updateStepperUI(3);
                    loadSavedAccounts();
                } else {
                    showToast(rData.message, 'error');
                    logToConsole(`[FAILED] Registration failed: ${rData.message}`, 'error');
                }
            } catch (err) {
                showToast('Terjadi kesalahan koneksi', 'error');
                logToConsole(`[ERROR] Registration network failure: ${err.message}`, 'error');
            } finally {
                btnRegister.disabled = false;
                btnRegister.innerHTML = '<span>Verifikasi & Buat Akun</span>';
            }
        });

        // Step Back
        btnBackStep1.addEventListener('click', () => {
            formVerifyOtp.classList.add('hidden');
            formSendOtp.classList.remove('hidden');
            updateStepperUI(1);
        });

        // Resend OTP
        btnResendOtp.addEventListener('click', () => {
            formSendOtp.dispatchEvent(new Event('submit'));
        });

        // Copy Token Button
        document.getElementById('btn-copy-new-token')?.addEventListener('click', () => {
            if (state.createdAccount?.token) {
                navigator.clipboard.writeText(state.createdAccount.token);
                showToast('Token berhasil disalin!', 'success');
            }
        });

        // Register Another Button
        document.getElementById('btn-register-another')?.addEventListener('click', () => {
            phoneInput.value = '';
            otpCodeInput.value = '';
            state.createdAccount = null;
            generateRandomMetadata('');

            step3Success.classList.add('hidden');
            formSendOtp.classList.remove('hidden');
            updateStepperUI(1);
        });
    }

    function updateStepperUI(stepNum) {
        document.querySelectorAll('.step').forEach((el, index) => {
            if (index + 1 <= stepNum) {
                el.classList.add('active');
            } else {
                el.classList.remove('active');
            }
        });
    }

    // ==============================================
    // SAVED ACCOUNTS TABLE MANAGEMENT
    // ==============================================
    async function loadSavedAccounts() {
        try {
            const res = await fetch('/api/accounts');
            const data = await res.json();

            if (data.success) {
                state.registeredAccounts = data.accounts || [];
                accountsCountBadge.textContent = state.registeredAccounts.length;
                renderAccountsTable();
            }
        } catch (e) {
            console.error("Error loading accounts:", e);
            logToConsole("Error loading accounts from server", 'error');
        }
    }

    function renderAccountsTable(filterQuery = '') {
        accountsTableBody.innerHTML = '';

        const filtered = state.registeredAccounts.filter(acc => {
            if (!filterQuery) return true;
            return (
                acc.phone.includes(filterQuery) ||
                (acc.nickname && acc.nickname.toLowerCase().includes(filterQuery)) ||
                (acc.email && acc.email.toLowerCase().includes(filterQuery))
            );
        });

        if (filtered.length === 0) {
            accountsTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center empty-state">Belum ada akun tersimpan. Gunakan menu "Daftar Akun Baru".</td>
                </tr>
            `;
            return;
        }

        filtered.forEach(acc => {
            const tr = document.createElement('tr');
            const dateStr = acc.registeredAt ? new Date(acc.registeredAt).toLocaleDateString('id-ID') : '-';

            tr.innerHTML = `
                <td><strong>${acc.phone}</strong></td>
                <td>${acc.nickname || '-'}</td>
                <td>${acc.email || '-'}</td>
                <td>
                    <span class="token-pill" title="${acc.token}">${acc.token.slice(0, 16)}...</span>
                </td>
                <td>${dateStr}</td>
                <td class="text-right">
                    <button class="btn btn-secondary btn-sm btn-check-token" data-token="${acc.token}">Cek Status</button>
                    <button class="btn btn-secondary btn-sm btn-copy-token" data-token="${acc.token}">Salin Token</button>
                    <button class="btn btn-secondary btn-sm btn-delete-account" data-phone="${acc.phone}" style="color: var(--red);">Hapus</button>
                </td>
            `;

            accountsTableBody.appendChild(tr);
        });

        // Add Listeners to Table Action Buttons
        document.querySelectorAll('.btn-copy-token').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const token = e.target.getAttribute('data-token');
                navigator.clipboard.writeText(token);
                showToast('Token disalin ke clipboard!', 'success');
            });
        });

        document.querySelectorAll('.btn-check-token').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const token = e.target.getAttribute('data-token');
                const targetBtn = e.target;
                targetBtn.disabled = true;
                targetBtn.textContent = 'Memeriksa...';

                try {
                    const res = await fetch('/api/check-token', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ token })
                    });
                    const data = await res.json();
                    if (data.valid) {
                        showToast(`Token Aktif! Profile: ${data.info?.nickname || 'Valid'}`, 'success');
                        logToConsole(`[TOKEN OK] Token for ${data.info?.nickname || 'user'} is active`, 'success');
                    } else {
                        showToast(`Token Tidak Valid / Expired: ${data.message}`, 'error');
                        logToConsole(`[TOKEN EXPIRED] ${data.message}`, 'error');
                    }
                } catch (err) {
                    showToast('Gagal mengecek token', 'error');
                } finally {
                    targetBtn.disabled = false;
                    targetBtn.textContent = 'Cek Status';
                }
            });
        });

        document.querySelectorAll('.btn-delete-account').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const phone = e.target.getAttribute('data-phone');
                if (confirm(`Yakin ingin menghapus akun ${phone} dari sistem?`)) {
                    try {
                        const res = await fetch(`/api/accounts/${phone}`, { method: 'DELETE' });
                        const data = await res.json();
                        if (data.success) {
                            showToast(`Akun ${phone} dihapus`, 'info');
                            loadSavedAccounts();
                        }
                    } catch (err) {
                        showToast('Gagal menghapus akun', 'error');
                    }
                }
            });
        });
    }

    function exportAccountsJson() {
        if (state.registeredAccounts.length === 0) {
            showToast('Tidak ada data akun untuk diexport', 'error');
            return;
        }
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.registeredAccounts, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `tomoro_accounts_${Date.now()}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        showToast('File JSON berhasil didownload!', 'success');
    }
});
