document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.querySelector('.toggle-brands-btn');
    const moreBrands = document.getElementById('moreBrands');

    if (!toggleBtn || !moreBrands) {
        return;
    }

    const labelEl = toggleBtn.querySelector('.toggle-brands-btn__label');

    toggleBtn.addEventListener('click', () => {
        const isOpen = moreBrands.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
        moreBrands.setAttribute('aria-hidden', String(!isOpen));
        if (labelEl) {
            labelEl.textContent = isOpen ? 'Show Less' : 'Show More Brands';
        }
    });
});
