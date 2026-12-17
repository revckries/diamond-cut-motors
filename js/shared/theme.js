document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'dcm-theme';
    const root = document.documentElement;
    const buttons = document.querySelectorAll('.theme-switch__btn[data-theme-value]');

    const getCurrentTheme = () =>
        root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

    const syncButtons = (theme) => {
        buttons.forEach((btn) => {
            const isActive = btn.getAttribute('data-theme-value') === theme;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });
    };

    const applyTheme = (theme, persist = true) => {
        const nextTheme = theme === 'dark' ? 'dark' : 'light';
        root.classList.add('theme-transitioning');

        if (nextTheme === 'dark') {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }

        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, nextTheme);
            } catch (e) {
                // Ignore storage errors in restricted environments
            }
        }

        syncButtons(nextTheme);
        window.setTimeout(() => {
            root.classList.remove('theme-transitioning');
        }, 300);
    };

    syncButtons(getCurrentTheme());

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const value = btn.getAttribute('data-theme-value');
            if (value !== getCurrentTheme()) {
                applyTheme(value, true);
            }
        });
    });

    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY && (event.newValue === 'dark' || event.newValue === 'light')) {
            applyTheme(event.newValue, false);
        }
    });
});
