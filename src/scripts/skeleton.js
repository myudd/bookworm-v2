export function currentCardSkeleton() {
    return `
        <div class="skeleton-current-card">
            <div class="skeleton skeleton-cover"></div>
            <div class="skeleton-info">
                <div class="skeleton skeleton-badge"></div>
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-author"></div>
                <div class="skeleton skeleton-progress-label"></div>
                <div class="skeleton skeleton-progress-bar"></div>
                <div class="skeleton skeleton-btn"></div>
            </div>
        </div>
    `;
}
export function bookItemSkeleton(count = 4) {
    return Array.from({ length: count }, () => `
        <li class="skeleton-book-item">
            <div class="skeleton skeleton-book-cover"></div>
            <div class="skeleton skeleton-book-text"></div>
            <div class="skeleton skeleton-book-text" style="width: 60%;"></div>
        </li>
    `).join('');
}

export function forecastSkeleton() {
    return `
        <div class="skeleton-forecast">
            <div class="skeleton skeleton-forecast-label"></div>
            <div class="skeleton skeleton-forecast-big"></div>
            <div class="skeleton skeleton-forecast-small"></div>
        </div>
    `;
}

export function showSkeletonOverlay(container, skeletonHtml) {
    if (!container) return;

    hideSkeletonOverlay(container);

    const computedPosition = getComputedStyle(container).position;
    if (computedPosition === 'static') {
        container.dataset.skeletonPosition = 'true';
        container.style.position = 'relative';
    }

    const overlay = document.createElement('div');
    overlay.className = 'skeleton-overlay';
    overlay.innerHTML = skeletonHtml;
    container.appendChild(overlay);
}

export function hideSkeletonOverlay(container) {
    if (!container) return;

    const existing = container.querySelector(':scope > .skeleton-overlay');
    if (existing) existing.remove();

    if (container.dataset.skeletonPosition === 'true') {
        container.style.position = '';
        delete container.dataset.skeletonPosition;
    }
}

export function isSkeletonActive(container) {
    return container?.dataset.skeletonActive === 'true';
}

export function clearSkeletonFlag(container) {
    if (container) delete container.dataset.skeletonActive;
}