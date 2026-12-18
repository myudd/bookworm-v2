import { storage } from "./storage.js";
import { refs } from "./refs.js";
import { makeActive } from "./helpers.js";
import Swiper from 'swiper';
import 'swiper/css';
import { Navigation, Pagination, Keyboard } from 'swiper/modules';

import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/bundle';

const slides = [...refs.swiperContainer.querySelectorAll('.swiper-slide')];
  const slideNames = slides.map(
    slide => slide.dataset.slideName || ''
);
const total = slides.length;
const slide = storage.getSlides('slide');
export const swiper = new Swiper(refs.swiperContainer, { 

    modules: [Navigation, Pagination, Keyboard],
    slidesPerView: 1,
    spaceBetween: 0,
    speed: 700,
    initialSlide: slide,
    navigation: {
        nextEl: '.footer-next-slide',
        prevEl: '.footer-prev-slide',
        disabledClass: 'is-disabled',
        
    },

    pagination: {
        el: '.footer-nav',
        clickable: true,
        bulletElement: 'button',
        bulletClass: 'footer-dot',
        bulletActiveClass: 'footer-dot--active',
        clickableClass: 'is-clickable',
        horizontalClass: 'is-horizontal',
        modifierClass: 'footer-nav--',
        dynamicBullets: true
        },
        keyboard: {
            enabled: true,
            onlyInViewport: true,    
        },
        on: {
            init: updateCounter,
            slideChange(swiper) {
                updateCounter(swiper)
                storage.setSlides(swiper.activeIndex, 'slide')
            },
        },
    

});
const list = swiper.slides.map((slide, i) => {
        const markup = `<li class="nav-item">0${i + 1} ${slide.dataset.slideName}</li>`;
        return markup;
    });
refs.navList.insertAdjacentHTML("beforeend", list.join(""));



export function updateCounter(swiper) {
    const i = swiper.activeIndex;
    const name = swiper.slides[i].dataset.slideName;
    const num = String(i + 1).padStart(2, '0');
    refs.currentPageSlider.innerHTML = `<b>${num} / ${total}</b> <span class="current-name">${name}</span>`;
    makeActive(refs.navList.children, i);
}

refs.navList.addEventListener('click', (event) => {
    const item = event.target.closest('.nav-item');
    if (!item) return;

    const index = Array.from(refs.navList.children).indexOf(item);
    swiper.slideTo(index);
});

updateCounter(swiper);
swiper.on('slideChange', updateCounter);
