// auth.js
// Handles Vanilla JS Glassmorphic UI for Sign In, Sign Up, and OTP flows.

export function openAuthModal(onLoginSuccess) {
    if (document.getElementById('auth-modal-container')) return;

    const modalContainer = document.createElement('div');
    modalContainer.id = 'auth-modal-container';
    modalContainer.style.cssText = `
        position: fixed;
        top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(15px);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Space Grotesk', sans-serif;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;

    const modalBox = document.createElement('div');
    modalBox.style.cssText = `
        background: rgba(10, 15, 30, 0.4);
        backdrop-filter: blur(25px);
        -webkit-backdrop-filter: blur(25px);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-top: 1px solid rgba(255, 255, 255, 0.3);
        border-left: 1px solid rgba(255, 255, 255, 0.3);
        box-shadow: 0 8px 32px 0 rgba(0, 210, 255, 0.15);
        border-radius: 20px;
        width: 500px;
        max-width: 90%;
        padding: 40px;
        color: white;
        position: relative;
        transform: scale(0.9);
        transition: transform 0.3s ease;
    `;

    // Close Button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
        position: absolute; right: 20px; top: 15px;
        background: none; border: none; color: #fff;
        font-size: 24px; cursor: pointer; opacity: 0.6;
    `;
    closeBtn.onmouseover = () => closeBtn.style.opacity = '1';
    closeBtn.onmouseout = () => closeBtn.style.opacity = '0.6';
    closeBtn.onclick = () => closeAuthModal();
    modalBox.appendChild(closeBtn);

    const title = document.createElement('h2');
    title.id = 'auth-title';
    title.innerText = 'SIGN IN';
    title.style.cssText = `margin: 0 0 30px 0; font-size: 32px; letter-spacing: 4px; color: #00d2ff; text-align: center; text-shadow: 0 0 10px rgba(0, 210, 255, 0.5);`;

    // Global Styles for Modal
    const styleBlock = document.createElement('style');
    styleBlock.innerHTML = `
        .auth-input {
            width: 100%; padding: 18px; margin-bottom: 22px;
            background: rgba(0,0,0,0.3); border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 12px; color: white; outline: none; box-sizing: border-box;
            font-family: 'Space Grotesk', sans-serif; font-size: 16px; letter-spacing: 1px;
            transition: all 0.3s ease; box-shadow: inset 0 2px 5px rgba(0,0,0,0.5);
        }
        .auth-input::placeholder { color: rgba(255,255,255,0.4); }
        .auth-input:focus { border-color: #00ff9d; background: rgba(0, 210, 255, 0.05); box-shadow: 0 0 10px rgba(0,255,157,0.2); }
        
        .auth-grid {
            display: grid; grid-template-columns: 1fr 1fr; gap: 15px;
        }

        .auth-btn {
            width: 100%; padding: 18px; background: linear-gradient(45deg, #00d2ff, #3a7bd5); color: #fff;
            border: none; border-radius: 12px; font-weight: bold; cursor: pointer;
            margin-top: 10px; transition: 0.3s; font-size: 18px; letter-spacing: 3px;
            text-transform: uppercase; box-shadow: 0 0 15px rgba(0, 210, 255, 0.4);
        }
        .auth-btn:hover { background: linear-gradient(45deg, #00ff9d, #00d2ff); box-shadow: 0 0 25px rgba(0, 255, 157, 0.6); transform: translateY(-3px); }
        .auth-link {
            color: rgba(255, 255, 255, 0.7); font-size: 14px; text-align: center;
            margin-top: 25px; cursor: pointer; display: block; font-weight: 500; letter-spacing: 1px; transition: color 0.3s; text-decoration: underline; text-decoration-color: transparent;
        }
        .auth-link:hover { color: #00ff9d; text-decoration-color: #00ff9d; }

        input[type="date"]::-webkit-calendar-picker-indicator {
            filter: invert(1); opacity: 0.6; cursor: pointer;
        }
    `;
    document.head.appendChild(styleBlock);

    // Form Container
    const formContainer = document.createElement('div');
    formContainer.id = 'auth-form-container';

    modalBox.appendChild(title);
    modalBox.appendChild(formContainer);
    modalContainer.appendChild(modalBox);
    document.body.appendChild(modalContainer);

    // Animation in
    requestAnimationFrame(() => {
        modalContainer.style.opacity = '1';
        modalBox.style.transform = 'scale(1)';
    });

    let currentMode = 'signin'; // 'signin', 'signup', 'otp'
    let storedSignupData = null;

    const renderSignIn = () => {
        currentMode = 'signin';
        title.innerText = 'SIGN IN';
        formContainer.innerHTML = `
            <input type="email" id="auth-email" class="auth-input" placeholder="Email Address" required />
            <input type="password" id="auth-password" class="auth-input" placeholder="Password" required />
            <div id="auth-error" style="color: #ff4d4d; font-size: 13px; margin-bottom: 15px; text-align: center; min-height: 20px;"></div>
            <button id="auth-submit-btn" class="auth-btn">ENTER ORBIT</button>
            <span id="switch-to-signup" class="auth-link">Don't have an account? Sign Up</span>
        `;
        document.getElementById('switch-to-signup').onclick = renderSignUp;
        document.getElementById('auth-submit-btn').onclick = handleSignIn;
    };

    const renderSignUp = () => {
        currentMode = 'signup';
        title.innerText = 'REGISTER';
        formContainer.innerHTML = `
            <input type="text" id="reg-fullname" class="auth-input" placeholder="Full Name" required />
            <input type="text" id="reg-nickname" class="auth-input" placeholder="Nickname (Your identity in the universe)" required />
            <input type="email" id="reg-email" class="auth-input" placeholder="Email Address" required />
            <div class="auth-grid">
                <input type="password" id="reg-password" class="auth-input" placeholder="Password" style="margin-bottom: 0;" required />
                <input type="date" id="reg-dob" class="auth-input" style="margin-bottom: 0;" required />
            </div>
            <div id="auth-error" style="color: #ff4d4d; font-size: 13px; margin: 15px 0; text-align: center; min-height: 20px;"></div>
            <button id="auth-submit-btn" class="auth-btn">CONTINUE TO VERIFY</button>
            <span id="switch-to-signin" class="auth-link">Already have an account? Sign In</span>
        `;
        document.getElementById('switch-to-signin').onclick = renderSignIn;
        document.getElementById('auth-submit-btn').onclick = handleSignUp;
    };

    const renderOTP = () => {
        currentMode = 'otp';
        title.innerText = 'VERIFY EMAIL';
        formContainer.innerHTML = `
            <p style="font-size: 14px; text-align: center; opacity: 0.8; margin-bottom: 25px; line-height: 1.5;">
                A 6-digit transmission has been sent to <br/><span style="color:#00d2ff;">${storedSignupData.email}</span>.
            </p>
            <input type="text" id="auth-otp" class="auth-input" placeholder="------" maxlength="6" style="text-align: center; letter-spacing: 15px; font-size: 28px; padding: 20px;" required />
            <div id="auth-error" style="color: #ff4d4d; font-size: 13px; margin-bottom: 15px; text-align: center; min-height: 20px;"></div>
            <button id="auth-submit-btn" class="auth-btn">COMPLETE REGISTRATION</button>
            <span id="switch-to-signup" class="auth-link">Cancel & Go Back</span>
        `;
        document.getElementById('switch-to-signup').onclick = renderSignUp;
        document.getElementById('auth-submit-btn').onclick = handleOTPVerify;
    };

    // --- Action Handlers --- //

    const showError = (msg) => {
        document.getElementById('auth-error').innerText = msg;
    };

    const handleSignIn = async () => {
        const email = document.getElementById('auth-email').value.trim();
        const password = document.getElementById('auth-password').value;
        if (!email || !password) return showError('All fields are required.');
        if (!email.includes('@')) return showError('Enter a valid email address.');
        const btn = document.getElementById('auth-submit-btn');
        btn.innerText = 'AUTHENTICATING...';

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('spaceToken', data.token);
                localStorage.setItem('spaceName', data.nickname);
                localStorage.setItem('spaceEmail', email);
                onLoginSuccess(data.nickname, email);
                closeAuthModal();
            } else {
                showError(data.message || 'Login failed');
                btn.innerText = 'ENTER ORBIT';
            }
        } catch (err) {
            showError('Network Error. Is backend running?');
            btn.innerText = 'ENTER ORBIT';
        }
    };

    const handleSignUp = async () => {
        const fullName = document.getElementById('reg-fullname').value.trim();
        const nickname = document.getElementById('reg-nickname').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value;
        const dob = document.getElementById('reg-dob').value;

        if (!fullName || !nickname || !email || !password || !dob) {
            return showError('All fields are required.');
        }

        if (!email.includes('@')) {
            return showError('Enter a valid email address.');
        }

        storedSignupData = { fullName, nickname, email, password, dob };
        const btn = document.getElementById('auth-submit-btn');
        btn.innerText = 'TRANSMITTING REQUEST...';

        try {
            const response = await fetch('/api/auth/send-otp', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();
            if (response.ok) {
                renderOTP();
            } else {
                showError(data.message || 'Verification Error');
                btn.innerText = 'CONTINUE TO VERIFY';
            }
        } catch (err) {
            showError('Network Error. Is backend running?');
            btn.innerText = 'CONTINUE TO VERIFY';
        }
    };

    const handleOTPVerify = async () => {
        const otp = document.getElementById('auth-otp').value.trim();
        if (!otp) return showError('Enter the 6-digit code.');

        const btn = document.getElementById('auth-submit-btn');
        btn.innerText = 'VERIFYING...';

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...storedSignupData, otp })
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('spaceToken', data.token);
                localStorage.setItem('spaceName', data.nickname);
                localStorage.setItem('spaceEmail', storedSignupData.email);
                onLoginSuccess(data.nickname, storedSignupData.email);
                closeAuthModal();
            } else {
                showError(data.message || 'OTP Invalid');
                btn.innerText = 'COMPLETE REGISTRATION';
            }
        } catch (err) {
            showError('Network Error. Is backend running?');
            console.error('Primary login request failed:', err);
            // Attempt a direct backend request as a fallback for development setups
            try {
                const fallbackUrl = 'http://localhost:5000/api/auth/login';
                const fbResp = await fetch(fallbackUrl, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const fbData = await fbResp.json();
                if (fbResp.ok) {
                    localStorage.setItem('spaceToken', fbData.token);
                    localStorage.setItem('spaceName', fbData.nickname);
                    localStorage.setItem('spaceEmail', email);
                    onLoginSuccess(fbData.nickname, email);
                    closeAuthModal();
                    return;
                } else {
                    showError(fbData.message || 'Login failed');
                }
            } catch (fbErr) {
                console.error('Fallback login request failed:', fbErr);
                showError('Network Error. Is backend running?');
            }
            btn.innerText = 'ENTER ORBIT';
            btn.innerText = 'COMPLETE REGISTRATION';
        }
    }

    function closeAuthModal() {
        modalContainer.style.opacity = '0';
        modalBox.style.transform = 'scale(0.9)';
        setTimeout(() => {
            modalContainer.remove();
        }, 300);
    }

    // Init
    renderSignIn();
}
