document.addEventListener('DOMContentLoaded', () => {
    const tabsContainer = document.querySelector('.auth-tabs');
    const tabButtons = document.querySelectorAll('.auth-tab-btn');
    const loginPanel = document.getElementById('login-panel');
    const registerPanel = document.getElementById('register-panel');

    const setAuthMode = (mode) => {
        const isRegister = mode === 'register';
        if (tabsContainer) {
            tabsContainer.setAttribute('data-active', mode);
        }

        tabButtons.forEach((btn) => {
            const active = btn.getAttribute('data-auth-mode') === mode;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', String(active));
        });

        if (loginPanel && registerPanel) {
            loginPanel.classList.toggle('is-active', !isRegister);
            loginPanel.hidden = isRegister;
            registerPanel.classList.toggle('is-active', isRegister);
            registerPanel.hidden = !isRegister;
        }
    };

    tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            setAuthMode(btn.getAttribute('data-auth-mode'));
        });
    });

    // Password Show / Hide Toggles
    document.querySelectorAll('.password-toggle').forEach((toggle) => {
        toggle.addEventListener('click', () => {
            const targetId = toggle.getAttribute('data-target');
            const input = targetId ? document.getElementById(targetId) : null;
            if (!input) {
                return;
            }
            const isHidden = input.type === 'password';
            input.type = isHidden ? 'text' : 'password';
            toggle.textContent = isHidden ? 'Hide' : 'Show';
            toggle.setAttribute('aria-pressed', String(isHidden));
        });
    });

    // Validation Helpers
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^[0-9]{10,15}$/;

    const setFieldState = (input, isValid, message = '') => {
        const control = input.closest('.form-control');
        if (!control) {
            return isValid;
        }
        const errorEl = control.querySelector('.error-msg');
        control.classList.toggle('error', !isValid);
        control.classList.toggle('success', isValid);
        if (errorEl) {
            errorEl.textContent = isValid ? '' : message;
        }
        return isValid;
    };

    const showFeedback = (feedbackEl, message, tone = 'is-success') => {
        if (!feedbackEl) {
            return;
        }
        feedbackEl.textContent = message;
        feedbackEl.classList.remove('is-success', 'is-info');
        feedbackEl.classList.add('is-visible', tone);
    };

    const hideFeedback = (feedbackEl) => {
        if (!feedbackEl) {
            return;
        }
        feedbackEl.textContent = '';
        feedbackEl.classList.remove('is-visible', 'is-success', 'is-info');
    };

    // Register Form Validation
    const registerForm = document.getElementById('register-form');
    const regName = document.getElementById('username');
    const regEmail = document.getElementById('email');
    const regPhone = document.getElementById('phone');
    const regPassword = document.getElementById('password');
    const regConfirm = document.getElementById('confirm-password');
    const regTerms = document.getElementById('terms');
    const regFeedback = document.getElementById('register-feedback');

    const validateName = () => {
        const val = regName.value.trim();
        if (!val) {
            return setFieldState(regName, false, '*Name is required.');
        }
        if (val.length < 3 || val.length > 30) {
            return setFieldState(regName, false, '*Name must be 3–30 characters.');
        }
        return setFieldState(regName, true);
    };

    const validateRegEmail = () => {
        const val = regEmail.value.trim();
        if (!val) {
            return setFieldState(regEmail, false, '*Email is required.');
        }
        if (!emailRegex.test(val)) {
            return setFieldState(regEmail, false, '*Please enter a valid email address.');
        }
        return setFieldState(regEmail, true);
    };

    const validatePhone = () => {
        const val = regPhone.value.trim();
        if (!val) {
            return setFieldState(regPhone, false, '*Phone number is required.');
        }
        if (!phoneRegex.test(val)) {
            return setFieldState(regPhone, false, '*Phone number must be 10–15 digits.');
        }
        return setFieldState(regPhone, true);
    };

    const validateRegPassword = () => {
        const val = regPassword.value;
        if (!val) {
            return setFieldState(regPassword, false, '*Password is required.');
        }
        if (val.length < 8 || val.length > 20) {
            return setFieldState(regPassword, false, '*Password must be 8–20 characters.');
        }
        return setFieldState(regPassword, true);
    };

    const validateConfirmPassword = () => {
        const val = regConfirm.value;
        if (!val) {
            return setFieldState(regConfirm, false, '*Please confirm your password.');
        }
        if (val !== regPassword.value) {
            return setFieldState(regConfirm, false, '*Passwords do not match.');
        }
        return setFieldState(regConfirm, true);
    };

    const validateTerms = () => {
        if (!regTerms.checked) {
            return setFieldState(regTerms, false, '*You must agree to the terms and services.');
        }
        return setFieldState(regTerms, true);
    };

    if (registerForm) {
        regName.addEventListener('input', () => {
            hideFeedback(regFeedback);
            validateName();
        });
        regEmail.addEventListener('input', () => {
            hideFeedback(regFeedback);
            validateRegEmail();
        });
        regPhone.addEventListener('input', () => {
            hideFeedback(regFeedback);
            validatePhone();
        });
        regPassword.addEventListener('input', () => {
            hideFeedback(regFeedback);
            validateRegPassword();
            if (regConfirm.value) {
                validateConfirmPassword();
            }
        });
        regConfirm.addEventListener('input', () => {
            hideFeedback(regFeedback);
            validateConfirmPassword();
        });
        regTerms.addEventListener('change', () => {
            hideFeedback(regFeedback);
            validateTerms();
        });

        registerForm.addEventListener('submit', (event) => {
            event.preventDefault();
            hideFeedback(regFeedback);

            const checks = [
                validateName(),
                validateRegEmail(),
                validatePhone(),
                validateRegPassword(),
                validateConfirmPassword(),
                validateTerms()
            ];

            if (checks.every(Boolean)) {
                showFeedback(
                    regFeedback,
                    `Account created for ${regName.value.trim()}! You can now sign in.`,
                    'is-success'
                );
                registerForm.reset();
                registerForm.querySelectorAll('.form-control').forEach((ctrl) => {
                    ctrl.classList.remove('success', 'error');
                });
            }
        });
    }

    // Login Form Validation & Forgot Password Handler
    const loginForm = document.getElementById('login-form');
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    const loginFeedback = document.getElementById('login-feedback');
    const forgotBtn = document.getElementById('forgot-password-btn');

    const validateLoginEmail = () => {
        const val = loginEmail.value.trim();
        if (!val) {
            return setFieldState(loginEmail, false, '*Email is required.');
        }
        if (!emailRegex.test(val)) {
            return setFieldState(loginEmail, false, '*Please enter a valid email address.');
        }
        return setFieldState(loginEmail, true);
    };

    const validateLoginPassword = () => {
        const val = loginPassword.value;
        if (!val) {
            return setFieldState(loginPassword, false, '*Password is required.');
        }
        if (val.length < 8 || val.length > 20) {
            return setFieldState(loginPassword, false, '*Password must be 8–20 characters.');
        }
        return setFieldState(loginPassword, true);
    };

    if (forgotBtn && loginEmail && loginFeedback) {
        forgotBtn.addEventListener('click', () => {
            const val = loginEmail.value.trim();
            if (emailRegex.test(val)) {
                showFeedback(
                    loginFeedback,
                    `Password reset instructions sent to ${val}.`,
                    'is-info'
                );
            } else {
                showFeedback(
                    loginFeedback,
                    'Enter your registered email address above, then click Forgot password.',
                    'is-info'
                );
                loginEmail.focus();
            }
        });
    }

    if (loginForm) {
        loginEmail.addEventListener('input', () => {
            hideFeedback(loginFeedback);
            validateLoginEmail();
        });
        loginPassword.addEventListener('input', () => {
            hideFeedback(loginFeedback);
            validateLoginPassword();
        });

        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            hideFeedback(loginFeedback);

            const isEmailOk = validateLoginEmail();
            const isPassOk = validateLoginPassword();

            if (isEmailOk && isPassOk) {
                showFeedback(
                    loginFeedback,
                    `Welcome back, ${loginEmail.value.trim()}!`,
                    'is-success'
                );
            }
        });
    }
});
