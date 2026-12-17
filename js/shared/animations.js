(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
        document.documentElement.classList.add('js-ready');
    }

    document.addEventListener('DOMContentLoaded', () => {
        // 1. Stagger children inside [data-reveal-stagger]
        document.querySelectorAll('[data-reveal-stagger]').forEach((container) => {
            const step = Number(container.getAttribute('data-reveal-stagger')) || 55;
            const children = container.querySelectorAll('[data-reveal]');
            children.forEach((child, idx) => {
                if (!child.style.getPropertyValue('--reveal-delay')) {
                    child.style.setProperty('--reveal-delay', `${idx * step}ms`);
                }
            });
        });

        // 2. Scroll Reveal Observer
        const revealEls = document.querySelectorAll('[data-reveal]');
        if (revealEls.length) {
            if (prefersReducedMotion || !('IntersectionObserver' in window)) {
                revealEls.forEach((el) => el.classList.add('is-revealed'));
            } else {
                const revealObserver = new IntersectionObserver(
                    (entries, obs) => {
                        entries.forEach((entry) => {
                            if (entry.isIntersecting) {
                                entry.target.classList.add('is-revealed');
                                entry.target.addEventListener(
                                    'transitionend',
                                    () => {
                                        entry.target.style.willChange = 'auto';
                                    },
                                    { once: true }
                                );
                                obs.unobserve(entry.target);
                            }
                        });
                    },
                    {
                        threshold: 0.1,
                        rootMargin: '0px 0px -32px 0px'
                    }
                );
                revealEls.forEach((el) => revealObserver.observe(el));
            }
        }

        // 3. Damped Lerp Parallax & Scroll Progress Loop (settles to 0% CPU when idle)
        const progressBar = document.querySelector('.scroll-progress');
        const heroBg = document.querySelector('.hero-section .background-image[data-parallax]');
        const heroFade = document.querySelector('.hero-text[data-hero-fade]');
        const parallaxCards = Array.from(document.querySelectorAll('[data-parallax-card]'));

        const state = {
            progress: 0,
            heroOffset: 0,
            heroDrift: 0,
            heroOpacity: 1,
            cards: parallaxCards.map(() => 0)
        };

        let rafId = null;

        const lerp = (current, target, factor) => current + (target - current) * factor;

        const tick = () => {
            const scrollY = window.scrollY || window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const isDesktop = window.innerWidth >= 768;
            let keepRunning = false;

            if (progressBar) {
                const targetProgress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
                if (prefersReducedMotion) {
                    state.progress = targetProgress;
                } else {
                    state.progress = lerp(state.progress, targetProgress, 0.16);
                    if (Math.abs(targetProgress - state.progress) > 0.0008) {
                        keepRunning = true;
                    } else {
                        state.progress = targetProgress;
                    }
                }
                progressBar.style.transform = `scaleX(${state.progress.toFixed(4)})`;
            }

            if (!prefersReducedMotion) {
                if (heroBg) {
                    const heroSection = heroBg.closest('.hero-section');
                    const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight;
                    const speed = Number(heroBg.getAttribute('data-parallax')) || 0.28;
                    const targetOffset = isDesktop && scrollY <= heroHeight ? scrollY * speed : 0;

                    state.heroOffset = lerp(state.heroOffset, targetOffset, 0.11);
                    if (Math.abs(targetOffset - state.heroOffset) > 0.04) {
                        keepRunning = true;
                    } else {
                        state.heroOffset = targetOffset;
                    }

                    if (isDesktop) {
                        heroBg.style.transform = `translate3d(0, ${state.heroOffset.toFixed(2)}px, 0) scale(1.12)`;
                    } else {
                        heroBg.style.transform = '';
                    }
                }

                if (heroFade) {
                    const heroSection = heroFade.closest('.hero-section');
                    const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight;
                    let targetDrift = 0;
                    let targetOpacity = 1;

                    if (isDesktop && scrollY <= heroHeight) {
                        const ratio = Math.min(1, scrollY / (heroHeight * 0.65));
                        targetDrift = scrollY * 0.14;
                        targetOpacity = Math.max(0, 1 - ratio * 0.85);
                    }

                    state.heroDrift = lerp(state.heroDrift, targetDrift, 0.11);
                    state.heroOpacity = lerp(state.heroOpacity, targetOpacity, 0.12);

                    if (
                        Math.abs(targetDrift - state.heroDrift) > 0.04 ||
                        Math.abs(targetOpacity - state.heroOpacity) > 0.002
                    ) {
                        keepRunning = true;
                    } else {
                        state.heroDrift = targetDrift;
                        state.heroOpacity = targetOpacity;
                    }

                    if (isDesktop) {
                        heroFade.style.transform = `translate3d(0, ${state.heroDrift.toFixed(2)}px, 0)`;
                        heroFade.style.opacity = state.heroOpacity.toFixed(3);
                    } else {
                        heroFade.style.transform = '';
                        heroFade.style.opacity = '';
                    }
                }

                if (parallaxCards.length) {
                    const vh = window.innerHeight;
                    parallaxCards.forEach((el, idx) => {
                        let targetShift = 0;
                        if (isDesktop) {
                            const rect = el.getBoundingClientRect();
                            if (rect.bottom > -40 && rect.top < vh + 40) {
                                const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
                                targetShift = centerOffset * -18;
                            } else {
                                targetShift = state.cards[idx];
                            }
                        }

                        state.cards[idx] = lerp(state.cards[idx], targetShift, 0.1);
                        if (Math.abs(targetShift - state.cards[idx]) > 0.04) {
                            keepRunning = true;
                        } else {
                            state.cards[idx] = targetShift;
                        }

                        if (isDesktop) {
                            el.style.transform = `translate3d(0, ${state.cards[idx].toFixed(2)}px, 0)`;
                        } else {
                            el.style.transform = '';
                        }
                    });
                }
            }

            if (keepRunning) {
                rafId = requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
        };

        const scheduleTick = () => {
            if (rafId === null) {
                rafId = requestAnimationFrame(tick);
            }
        };

        scheduleTick();
        window.addEventListener('scroll', scheduleTick, { passive: true });
        window.addEventListener('resize', scheduleTick, { passive: true });

        // 4. Vehicle Quick-View Modal
        const modal = document.getElementById('carModal');
        if (modal) {
            const modalImg = modal.querySelector('#carModalImg');
            const modalTag = modal.querySelector('#carModalTag');
            const modalBrand = modal.querySelector('#carModalBrand');
            const modalTitle = modal.querySelector('#carModalTitle');
            const modalPrice = modal.querySelector('#carModalPrice');
            const modalCategory = modal.querySelector('#carModalCategory');
            const closeBtn = modal.querySelector('#carModalClose');

            const openModal = (card) => {
                const img = card.querySelector('img');
                const brand = card.getAttribute('data-brand') || '';
                const model = card.getAttribute('data-model') || '';
                const price = card.getAttribute('data-price') || '';
                const tag = card.getAttribute('data-tag') || 'Featured';

                if (modalImg && img) {
                    modalImg.src = img.src;
                    modalImg.alt = `${brand} ${model}`.trim();
                }
                if (modalTag) modalTag.textContent = tag;
                if (modalBrand) modalBrand.textContent = brand;
                if (modalTitle) modalTitle.textContent = model;
                if (modalPrice) modalPrice.textContent = price;
                if (modalCategory) modalCategory.textContent = tag;

                modal.classList.add('is-open');
                modal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                if (closeBtn) closeBtn.focus();
            };

            const closeModal = () => {
                modal.classList.remove('is-open');
                modal.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';
            };

            document.querySelectorAll('[data-car-card]').forEach((card) => {
                card.setAttribute('tabindex', '0');
                card.setAttribute('role', 'button');
                card.addEventListener('click', () => openModal(card));
                card.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openModal(card);
                    }
                });
            });

            if (closeBtn) {
                closeBtn.addEventListener('click', closeModal);
            }

            modal.addEventListener('click', (event) => {
                if (event.target === modal) {
                    closeModal();
                }
            });

            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape' && modal.classList.contains('is-open')) {
                    closeModal();
                }
            });
        }
    });
})();
