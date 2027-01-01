// import { storage } from "./storage.js";
import { Book, renderBookItem } from "./book-class.js";
import { refs } from "./refs.js";

import { log } from "firebase/firestore/pipelines";
import { getBooks } from "./new-book-storage";
import { makeRecomends, renderBooks, renderRecomends } from "./render-functions.js";
import { fetchBooksRemote, updateBookRemote } from "./get-books-from-api.js";
import {makeActive, makeUnactive} from "./helpers.js"

import Swiper from 'swiper';
import 'swiper/css';
import { Navigation, Pagination, Keyboard } from 'swiper/modules';
import { storage } from "./storage.js";
import { getTargetRemote } from "./user-info.js";
import { all } from "axios";
import { renderNotesList } from "./notes.js";
import { currentCardSkeleton, showSkeletonOverlay, forecastSkeleton, hideSkeletonOverlay } from './skeleton.js';
const iconsUrl = `${import.meta.env.BASE_URL}img/icons.svg`;

const palette = ['#E4EEE8', '#F6DDD2', '#F1D9A8', '#E6DEC9'];
function getRandomColor(colors) {
    return colors[Math.floor(Math.random() * colors.length)];
}

let currentBook = null;

export const showProgress = (item) => {
    const currentContainers = document.querySelectorAll('.book-for-now');
    for (const container of currentContainers) {
        container.querySelectorAll('.current-book-info').forEach((card) => {
            if (card.dataset.id === item.id) {                
                card.querySelector('.current-book-page').textContent = `Сторінка ${+item.currentPage} з ${+item.pages}`;
                card.querySelector('.current-book-percent').textContent = +item.percent;
                card.querySelector('.range-fill').value = +item.percent;
            }
        });
    }
}

export const addCurrent = async (book) => {
    book.currentPage = 0;

    const books = await getBooks();
    currentBook = books.find(b => b.id === book.id);

}

export const removeCurrent = async (id) => {
    const containers = document.querySelectorAll('.book-for-now');

    for (const container of containers) {
        container.querySelectorAll('.current-book-info').forEach((card) => {

            if (card.dataset.id === id) {
                card.remove();
            }
        });
    }
    const books = await fetchBooksRemote();
    const book = books.find(book => book.id === id);
    const totalCurrents = books.filter(book => book.current).length;
    updateBookRemote({ id: book.id, current: false })

    if (totalCurrents > 1) {
        currentBook = currentBook < totalCurrents ? currentBook : 0;

    }
    
    await renderCurrentBooks();
}

let currentSwipers = [];

export async function renderCurrentBooks() {
    const currentContainer = document.querySelectorAll('.book-for-now');
    currentContainer.forEach((container) => {
        showSkeletonOverlay(container, currentCardSkeleton());
    });

    
    const books = await fetchBooksRemote();
    const currentBooks = books.filter((b) => b.current);

    if (currentBooks.length > 0) {
        currentContainer.forEach((container) => {
            hideSkeletonOverlay(container);

            container.innerHTML = `<div class="swiper-wrapper"></div>`;
            const wrapper = container.querySelector('.swiper-wrapper');

            if (currentBooks.length > 1) {
                const btns = `<div class="current-slides-btns form-btns">
                    <button type="button" class="current-prev-slide">
                        <svg width="15" height="15">
                            <use href="${iconsUrl}#icon-chevron-left"></use>
                        </svg>   
                    </button>
                    <button type="button" class="current-next-slide">
                        <svg width="15" height="15">
                            <use href="${iconsUrl}#icon-chevron-right"></use>
                        </svg>
                    </button>
                </div>`;
                container.insertAdjacentHTML('afterbegin', btns)
            }
            currentBooks.forEach((book) => {
                const b = new Book(book);
                const currentMarkup =

                    `<div class="swiper-slide">
            <ul class="current-book-info"
                data-id="${book.id}">
                        <li class="book-preview">
                        <img alt="${b.alt}" src="${b.src}">
                        </li>
                        <ul class="all-info-block">
                            <li>
                                <span class="current-cat" style="background: ${getRandomColor(palette)}">${b.category}</span>
                            </li>
                            <li>
                                <h3 class="current-title">${b.title}</h3>
                            </li>
                            <li>
                                <p class="current-author">${b.author}</p>
                            </li>
                            <li class="progress-block">
                                <span class="current-book-page">Сторінка ${book.currentPage} з ${+b.pages}</span>
                                <output class="current-book-percent" for="percents-readed">${+b.percent}</output>
                                <input class="range-fill" value="${+b.percent}" disabled 
                                type="range" name="current-book-percent" 
                                id="percents-readed">
                
                            </li>
                            <div class="current-book-btns form-btns">
                                <button type="button" class="btn-unactive-color" 
                                data-note-acts="open">Переглянути нотатки</button>
                                <button type="button" class="new-pages-count" 
                                data-progress-acts="open">Оновити прогрес</button>
                            </div>
                        </ul>
                    </ul>
                </div>
                `;
                wrapper.insertAdjacentHTML('beforeend', currentMarkup);
            });
        });
        initCurrentSwiper();
        
    } else {
        currentContainer.forEach((container) => {
            
            hideSkeletonOverlay(container);
            container.innerHTML = `<h2 class="current-item-name">Зараз читаю</h2>
                <p class="current-empty">Поки що нічого не читаєте. Оберіть книгу серед популярних нижче</p>
            `;
        });
        
        
        await renderRecomends(currentContainer[1]);
        currentSwipers = [];
    }
}

export async function currentEvents() {

    const containers = document.querySelectorAll('.book-for-now');
    for (const container of containers) {
        container.addEventListener('click', async (event) => {
            const bookInfoEl = event.target.closest('.current-book-info');
            if (!bookInfoEl) return;

            
            if (event.target.dataset.progressActs === 'open') {
                progressFormRender(bookInfoEl.dataset.id)
                
            }

        })
    }
}
async function progressFormRender(id) {
    const books = await fetchBooksRemote();
    const book = books.find(item => item.id === id);

    refs.progressForm.reset();
    refs.progressBook.textContent = book.title;
    refs.progressTotal.textContent = +book.pages;
    refs.pageInput.max = +book.pages;
    refs.pageInput.value = +book.currentPage || 0;
    makeActive(refs.progressWrapper);
    refs.pageInput.focus();
}

currentEvents()
refs.progressWrapper.addEventListener('click', (event) => {

    if (event.target.dataset.noteActs !== 'cancel'
        && event.target.dataset.noteActs !== 'close'
        && event.target !== event.currentTarget) return;
    refs.progressForm.reset();
    makeUnactive(refs.progressWrapper);
})

refs.progressForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const page = +refs.pageInput.value;

    const books = await fetchBooksRemote();
    const book = books.find(book => book.title === refs.progressBook.textContent);
    book.currentPage = +page;
    book.percent = +book.pages > 0
        ? Math.round((+book.currentPage / +book.pages) * 100)
        : 0;
    updateBookRemote({ id: book.id, currentPage: page, percent: book.percent });
    makeUnactive(refs.progressWrapper);
    
    

    if (page === +book.pages) {
        document.querySelectorAll('.book-item').forEach((item) => {
            if (item.dataset.id === book.id) {
                item.querySelector('.clock-check').checked = false;
            }
        });
        await renderBooks();
        removeCurrent(book.id);
    } else {
        showProgress(book);
    }
    await renderLatest(book.id);
});

function initCurrentSwiper() {
    currentSwipers.forEach((swiper) => swiper.destroy(true, true));
    currentSwipers = [];
    const currentContainers = document.querySelectorAll('.book-for-now')
    currentContainers.forEach((container) => {
        const nextBtn = container.querySelector('.current-next-slide');
        const prevBtn = container.querySelector('.current-prev-slide');
        const currentSwiper = new Swiper(container, {
            modules: [Navigation, Pagination, Keyboard],
            slidesPerView: 1,
            spaceBetween: 0,
            speed: 700,
            initialSlide: storage.getSlides('currentItem'),
            navigation: {
                nextEl: nextBtn,
                prevEl: prevBtn,
                disabledClass: 'is-disabled',
            },
            keyboard: {
                enabled: true,
                onlyInViewport: true,
            },
            on: {
                slideChange(swiper) {
                    storage.setSlides(swiper.activeIndex, 'currentItem');
                    updateInfoForActiveSlide(swiper);
                },
                init(swiper) {
                    updateInfoForActiveSlide(swiper);
                },
            },
        });

        currentSwipers.push(currentSwiper);
    });
}


async function updateInfoForActiveSlide(swiper) {
    const activeSlideEl = swiper.slides[swiper.activeIndex];
    const bookInfoEl = activeSlideEl?.querySelector('.current-book-info');

    if (bookInfoEl) {
        renderLatest(bookInfoEl.dataset.id);
        await renderNotesList();
    }
}

export async function renderLatest(id) {
    if (!id) return;
    const forecastBlock = document.querySelector('.forecast-block');
    showSkeletonOverlay(forecastBlock, forecastSkeleton());
    const books = await fetchBooksRemote();
    if (!books) return;

    const current = books.find(book => book.id === id);
    if (!current) {
        console.error('Книгу за id не знайдено:', id);
        return;
    }

    

    const done = books.filter(book => book.done);
    const currentCard = Array.from(document.querySelectorAll('.current-book-info'))
        .find(book => book.dataset.id === id);
    
    const today = new Date().getDay();
    const target = await getTargetRemote();
    const speed = target.speed;
    let prognoseMsg;

    let futureDate = today;
    let month = 0;
    
    const currentPage = current.currentPage;
    let inDay = Math.floor((+current.pages - +currentPage) / +speed);
    

    if (current.pages) {
        if (inDay > 0) {
            futureDate = `${inDay} 
            ${inDay > 5 ? 'днів'
                : inDay > 1 && inDay < 5 ? 'дні'
                : 'день'
            }`
            prognoseMsg = `через ${inDay} ${inDay > 5 ? 'днів'
                : inDay > 1 && inDay < 5 ? 'дні'
                : 'день'
            } · буде ${done.length + 1} книгою року`;
        } else if (inDay > 30) {
            month++;
            futureDate = `${month} ${month > 1 ? "місяць" : month >= 2 && month <= 4 ? "місяці" : "місяців"} ${futureDate - 30} днів`;
        } else if (inDay === 0) {
            futureDate = `сьогодні`;
            prognoseMsg = `сьогодні! · буде ${done.length + 1} книгою року`;
        } else {
            prognoseMsg = "Схоже, у цієї книги немає даних про сторінки"
        }
    }
    
    
    refs.titlePrognose.textContent = `Завершите "${current.title}"`;
    refs.dateEndPrognose.textContent = `${futureDate}`;
    refs.dateAmount.textContent = prognoseMsg;
    refs.pagesPerDay.textContent = `${target.speed} сторінок/день`;
    hideSkeletonOverlay(forecastBlock);
    await renderNotesList()

};