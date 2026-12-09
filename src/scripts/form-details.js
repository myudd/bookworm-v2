import { Calendar, motion, time, weeks } from 'vanilla-calendar-pro';
import 'vanilla-calendar-pro/styles/core.css';
import 'vanilla-calendar-pro/styles/motion.css';
import 'vanilla-calendar-pro/styles/time.css';
import 'vanilla-calendar-pro/styles/weeks.css';
import { Book } from './add-new.js';
import { targetShelf } from './book-shelf.js';
import { storage } from './storage.js';
import { uploadCurrentSlides } from './main-slider.js';

export const searchSuggestions = document.querySelector('.search-suggestions');
export const modalAddNew = document.querySelector('.modal-add-new');
export const additionalForm = modalAddNew.querySelector('.add-book-details');
export const addForm = modalAddNew.querySelector('.form-add-new');
export const data = new FormData();

const keepDate = { dates: false, month: false, year: false, time: false };

const title = additionalForm.elements.title;
const author = additionalForm.elements.author;
const pages = additionalForm.elements.pages;
const dates = additionalForm.elements.calendar;
const rating = additionalForm.elements.starlike;
const reading = additionalForm.elements.reading;
const dateHidden = additionalForm.elements.date;
let selectedDates = [];
const calendar = new Calendar('#calendar', 
    {
        locale: 'uk-UA',
        selectedTheme: 'light',
        extensions: [motion, time, weeks],
        animation: true,
        theme: 'light',
        enableSwipe: true,
        selectionDatesMode: 'multiple-ranged',
        enableEdgeDatesOnly: true,
        enableCollapse: true,
        enableJumpToSelectedDate: true,
        onClickDate(self) {
            selectedDates = [...self.context.selectedDates];
            dateHidden.value = selectedDates.join(', ');
            data.dates = dateHidden.value;
        }
    }
);
calendar.init();
export const addDetails = async (book) => {
    addForm.classList.remove('active');
    searchSuggestions.classList.remove('active');
    additionalForm.classList.add('active');

    const elem = new Book(book);
    title.value = book.title;
    author.value = book.authors;

    if (!additionalForm.elements.reading.checked) {
        pages.value = +book.pages;
        pages.setAttribute('disabled', true);
        const pagesCount = book.pages.toString();
        document.querySelector('.all-pages').textContent = `Прочитано всю книжку: ${book.pages} 
        ${pagesCount.endsWith("1") ? "сторінку" : pagesCount.padEnd(1) >= 2 && +pagesCount.padEnd(1) <= 4 ? "сторінки" : "сторінок"
    }`
    } 
    
    if (additionalForm.elements.newfav.checked) { 
        
        elem.setParams(book, elem,
            targetShelf('fav'),
            'favorite', 'favorites', 'favorite'
        )
    }
    if (reading.checked) { 
        elem.setParams(book, elem,
            targetShelf('current'),
            'current', 'currents', 'current'
        )
    }
    
        
}

additionalForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    let pagesNotEnd = additionalForm.pages.value.trim();
    if (pagesNotEnd === "") {
        alert("Будь ласка, введіть кількість сторінок");
        return;
    }
    if (data) {
        try {
            storage.books.map(book => {
                if (book.title === data.title) {
                    book.dates = data.dates.length > 0 ? data.dates : dateHidden.value;
                    book.rating = +data.rating;
                    if (additionalForm.elements.reading.checked) {
                        book.pages = +pages.value;
                        book.done = false;
                    } else {
                        book.pages = +book.pages;
                        book.done = true;

                    }
                    
                    book.currentPage = data.currentPage;
                    storage.update(book);
                }
            })
        } catch {'error', data}
        
    }
    const stored = storage.books.find((item) => item.title === title.value);
    const elem = new Book(stored);
    if (additionalForm.elements.newfav.checked) {
        elem.setParams(elem, elem, targetShelf('fav'), 'favorite', 'favorites', 'favorite');
    }
    if (reading.checked) {
        elem.setParams(elem, elem, targetShelf('current'), 'current', 'currents', 'current');
    }

    modalAddNew.classList.remove('active');
    uploadCurrentSlides(2);
    additionalForm.reset();
    addForm.reset();
    dateHidden.value = '';
})
additionalForm.addEventListener('change', (event) => {

    if (event.target === reading){
        if (additionalForm.elements.reading.checked) {
            calendar.set({ disableAllDates: true }, keepDate);
            pages.removeAttribute('disabled');
            pages.value = 0;
            data.done = false;
            data.current = true;

        } else {
            calendar.set({ disableAllDates: false }, keepDate);
            data.done = true;
            data.current = false;
            
        }
    }
    if (additionalForm.elements.progress.value === "part"){
        pages.removeAttribute('disabled');
        document.querySelector('.all-pages').textContent = "";
    }
    if (additionalForm.elements.like.value === "like" && +rating.value >= 3) {
        document.querySelector('.new-book-is-fav').classList.add('active')
    } else {
        document.querySelector('.new-book-is-fav').classList.remove('active')

    }
    data.title = title.value;
    data.author = author.value;
    data.rating = +rating.value;
    data.currentPage = +pages.value || 0;


})


document.querySelector('.add-book-close').addEventListener('click', () => {
    additionalForm.reset();
    addForm.reset();
    modalAddNew.classList.remove('active');
    additionalForm.classList.remove('active');
})