document.addEventListener('DOMContentLoaded', () => {
    const sliderStates = {
        new: { index: 0 },
        used: { index: 0 }
    };

    const getVisibleItems = () => {
        if (window.innerWidth >= 1024) {
            return 4;
        }
        if (window.innerWidth >= 640) {
            return 2;
        }
        return 1;
    };

    const updateSliderPosition = (type) => {
        const slider = document.querySelector(`.slider[data-slider="${type}"]`);
        if (!slider) {
            return;
        }

        const items = slider.querySelectorAll('.slider-item');
        const visibleItems = getVisibleItems();
        const maxIndex = Math.max(0, items.length - visibleItems);

        if (sliderStates[type].index > maxIndex) {
            sliderStates[type].index = maxIndex;
        }
        if (sliderStates[type].index < 0) {
            sliderStates[type].index = 0;
        }

        const offsetPercent = -(sliderStates[type].index * 100) / visibleItems;
        slider.style.transform = `translateX(${offsetPercent}%)`;

        const counterEl = document.querySelector(`[data-slider-counter="${type}"]`);
        if (counterEl) {
            counterEl.textContent = `${sliderStates[type].index + 1} / ${maxIndex + 1}`;
        }
    };

    const moveSlide = (direction, type) => {
        const slider = document.querySelector(`.slider[data-slider="${type}"]`);
        if (!slider || !sliderStates[type]) {
            return;
        }

        const items = slider.querySelectorAll('.slider-item');
        const visibleItems = getVisibleItems();
        const maxIndex = Math.max(0, items.length - visibleItems);

        sliderStates[type].index += direction;

        if (sliderStates[type].index < 0) {
            sliderStates[type].index = maxIndex;
        } else if (sliderStates[type].index > maxIndex) {
            sliderStates[type].index = 0;
        }

        updateSliderPosition(type);
    };

    document.querySelectorAll('.slider-btn[data-slider][data-dir]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const type = btn.getAttribute('data-slider');
            const dir = Number(btn.getAttribute('data-dir'));
            moveSlide(dir, type);
        });
    });

    // Touch swipe support on each slider container
    document.querySelectorAll('.slider-container[data-slider-container]').forEach((containerEl) => {
        const type = containerEl.getAttribute('data-slider-container');
        let touchStartX = 0;

        containerEl.addEventListener(
            'touchstart',
            (event) => {
                touchStartX = event.changedTouches[0].clientX;
            },
            { passive: true }
        );

        containerEl.addEventListener(
            'touchend',
            (event) => {
                const deltaX = event.changedTouches[0].clientX - touchStartX;
                if (Math.abs(deltaX) > 40) {
                    moveSlide(deltaX < 0 ? 1 : -1, type);
                }
            },
            { passive: true }
        );
    });

    window.addEventListener(
        'resize',
        () => {
            updateSliderPosition('new');
            updateSliderPosition('used');
        },
        { passive: true }
    );

    updateSliderPosition('new');
    updateSliderPosition('used');
});
