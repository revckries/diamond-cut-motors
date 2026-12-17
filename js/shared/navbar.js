document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const menuBtn = document.getElementById('menuToggle');
    const navDrawer = document.getElementById('navDrawer');
    const navBackdrop = document.getElementById('navBackdrop');
    const allNavLinks = document.querySelectorAll('.desktop-nav a, .nav-drawer a');

    // Highlight active link across desktop and mobile navigation
    const currentPage = window.location.pathname.split('/').pop() || 'home.html';
    allNavLinks.forEach((link) => {
        const hrefPage = (link.getAttribute('href') || '').split('/').pop();
        if (hrefPage === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    if (menuBtn && navDrawer) {
        const drawerLinks = navDrawer.querySelectorAll('a');

        const setMenuState = (open) => {
            navDrawer.classList.toggle('is-open', open);
            if (navBackdrop) {
                navBackdrop.classList.toggle('is-open', open);
            }
            menuBtn.classList.toggle('is-active', open);
            if (header) {
                header.classList.toggle('menu-open', open);
            }
            menuBtn.setAttribute('aria-expanded', String(open));
            navDrawer.setAttribute('aria-hidden', String(!open));
            document.body.style.overflow = open ? 'hidden' : '';
        };

        menuBtn.addEventListener('click', () => {
            const isOpen = navDrawer.classList.contains('is-open');
            setMenuState(!isOpen);
        });

        if (navBackdrop) {
            navBackdrop.addEventListener('click', () => setMenuState(false));
        }

        drawerLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navDrawer.classList.contains('is-open')) {
                setMenuState(false);
                menuBtn.focus();
            }
        });

        window.addEventListener(
            'resize',
            () => {
                if (window.innerWidth >= 900 && navDrawer.classList.contains('is-open')) {
                    setMenuState(false);
                }
            },
            { passive: true }
        );
    }

    if (header) {
        const updateHeaderScroll = () => {
            header.classList.toggle('scrolled', window.scrollY > 36);
        };

        updateHeaderScroll();
        window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    }
});
