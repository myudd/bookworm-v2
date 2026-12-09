import { storage } from "./storage.js";
import { renderLatest } from "./notes.js";
import { currentContainer, getAllCurrents } from "./current.js";

const footerNext = document.querySelector('.footer-next-slide'),
    footerPrev = document.querySelector('.footer-prev-slide');
export const totalSlides = document.querySelectorAll('.main-slide-item'); 
export const footerNav = document.querySelectorAll('.footer-nav-item'); 

totalSlides.forEach((slide, i) => {
    const list = `<li class="nav-item">0${i + 1} ${slide.dataset.slideName}</li>`;
    document.querySelector('.nav-list').insertAdjacentHTML("beforeend", list);
})

export const mainNav = Array.from(document.querySelectorAll('.nav-item'));

export const uploadCurrentSlides = (slide) => {
    let currentSlide = +slide;
    for (const prevs of totalSlides) {
        prevs.classList.remove('active');
    }
    for (let i = 0; i < mainNav.length; i++) {
        mainNav[i].classList.remove('active');
        footerNav[i].classList.remove('current');
    }

    totalSlides[currentSlide].classList.add('active');
    footerNav[currentSlide].classList.add('current');
    mainNav[currentSlide].classList.add('active');
    document.querySelector('.current-page').innerHTML =
        `0${currentSlide + 1} / ${totalSlides.length} 
        <span class="current-name">${totalSlides[currentSlide].dataset.slideName}</span>
    `;
}


export const slider = (event, slide) => {
    let currentSlide = slide;
    if (event.target === footerNext || event.target.parentNode === footerNext) {
        
        if (currentSlide < totalSlides.length - 1) {
            currentSlide++;
        } else {
            currentSlide = 0;
        }

    }
    if (event.target === footerPrev || event.target.parentNode === footerPrev) {
        
        if (currentSlide > 0) {
            currentSlide--;
        } else {
            currentSlide = totalSlides.length - 1;
        }
        
        
    }
    if (event.target.closest('.show-forecast')) {
        currentSlide = 3;
    }
    for (let i = 0; i < mainNav.length; i++) {
        if (footerNav[i] === event.target || mainNav[i] === event.target) {
            currentSlide = i;
        }
    }
    uploadCurrentSlides(currentSlide);
    storage.setSlides(currentSlide, 'slide');
}



export const uploadCurrentBooks = (slide) => {
    for (const container of currentContainer) {
        const cards = container.querySelectorAll('.current-book-info');
        cards.forEach((card) => card.classList.remove('active'));
        if(cards[slide]) cards[slide].classList.add('active');

    }
    renderLatest();
    
    
}

