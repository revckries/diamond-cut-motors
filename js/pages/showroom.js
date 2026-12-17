document.addEventListener('DOMContentLoaded', () => {
    const carousel = document.querySelector('.carousel');
    const carouselItems = Array.from(document.querySelectorAll('.carousel__item'));
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const dots = Array.from(document.querySelectorAll('.carousel__dot'));

    if (!carousel || carouselItems.length < 3 || !leftBtn || !rightBtn) {
        return;
    }

    let currentIndex = carouselItems.findIndex((item) =>
        item.classList.contains('carousel__item--main')
    );
    if (currentIndex === -1) {
        currentIndex = 0;
    }

    const total = carouselItems.length;

    const renderCarousel = () => {
        const leftIndex = (currentIndex - 1 + total) % total;
        const rightIndex = (currentIndex + 1) % total;

        carouselItems.forEach((item, idx) => {
            item.classList.remove(
                'carousel__item--main',
                'carousel__item--left',
                'carousel__item--right'
            );

            if (idx === currentIndex) {
                item.classList.add('carousel__item--main');
            } else if (idx === leftIndex) {
                item.classList.add('carousel__item--left');
            } else if (idx === rightIndex) {
                item.classList.add('carousel__item--right');
            }
        });

        dots.forEach((dot, idx) => {
            const active = idx === currentIndex;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-current', String(active));
        });
    };

    const goNext = () => {
        currentIndex = (currentIndex + 1) % total;
        renderCarousel();
    };

    const goPrev = () => {
        currentIndex = (currentIndex - 1 + total) % total;
        renderCarousel();
    };

    rightBtn.addEventListener('click', goNext);
    leftBtn.addEventListener('click', goPrev);

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            currentIndex = idx;
            renderCarousel();
        });
    });

    carouselItems.forEach((item) => {
        item.addEventListener('click', () => {
            if (item.classList.contains('carousel__item--left')) {
                goPrev();
            } else if (item.classList.contains('carousel__item--right')) {
                goNext();
            }
        });
    });

    // Touch swipe support
    let touchStartX = 0;
    carousel.addEventListener(
        'touchstart',
        (event) => {
            touchStartX = event.changedTouches[0].clientX;
        },
        { passive: true }
    );

    carousel.addEventListener(
        'touchend',
        (event) => {
            const deltaX = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(deltaX) > 40) {
                if (deltaX < 0) {
                    goNext();
                } else {
                    goPrev();
                }
            }
        },
        { passive: true }
    );

    // Keyboard arrow support when carousel is visible in viewport
    document.addEventListener('keydown', (event) => {
        const rect = carousel.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (!inView) {
            return;
        }
        if (event.key === 'ArrowRight') {
            goNext();
        } else if (event.key === 'ArrowLeft') {
            goPrev();
        }
    });

    renderCarousel();
});
