import { Book } from "./add-new.js";
import {totalSlides } from "./main-slider.js";
import { date } from "./targets.js";
import { queueList } from "./book-shelf.js";

const allDates = [];    

export default class LocalStorage {
   
    constructor() {
        this.books = JSON.parse(localStorage.getItem('books')) || [];
        this.favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        this.currents = JSON.parse(localStorage.getItem('currents')) || [];
        this.notes = JSON.parse(localStorage.getItem('notes')) || [];
        this.done = JSON.parse(localStorage.getItem('done')) || [];
        this.currentList = +localStorage.getItem('currentList') || 0;
        this.currentItem = +localStorage.getItem('currentItem') || 0;
        this.target = JSON.parse(localStorage.getItem('target')) || {};
        this.time = +localStorage.getItem('time') || 0;
        this.today = localStorage.getItem('today') || 0;
        this.queue = JSON.parse(localStorage.getItem('queue')) || [];
        this.queueTotalPages = +localStorage.getItem('queueTotalPages') || 0;
        this.theme = localStorage.getItem('theme') || 0;
    
        
    }
    create(data) {
        if (this.books.some((b) => b.title === data.title)) return false;
        data.token = this.token;
        this.books.push(data);
        localStorage.setItem('books', JSON.stringify(this.books))
        return true;
    }
    getIndex(token) {
        for (let i = 0; i < this.books.length; i++){
            if (this.books[i].token === token) {
                return i;
            }
        }
        return -1;
    }
    get token() {
        return Math.random().toString(10).substring(2, 9) + Math.random().toString(10).substring(2, 9);
    }
    update(data) {
        const books = JSON.parse(localStorage.getItem('books')) || [];
        const index = this.books.findIndex((b) => b.title === data.title);
        if (index === -1) return;
        this.books[index] = { ...this.books[index], ...data };
        localStorage.setItem('books', JSON.stringify(this.books));

    }

    upload(locale) {
        const books = JSON.parse(localStorage.getItem('books')) || [];
        books.map((book) => {
            const bookItem = new Book(book);
            locale.insertAdjacentHTML("beforeend", bookItem.markup)
        });
    }
    delete(data) {
        let index = this.getIndex(data.token);
        if (index !== -1) {
            this.books.splice(index, 1);
            localStorage.setItem('books', JSON.stringify(this.books))
        }
    }


    setSlides(slide, key) {
        localStorage.setItem(key, slide);
    }
    getSlides(key) {
        return localStorage.getItem(key) || 0;
    }


    setTarget(targetCount, speed) {
        this.target = {target: targetCount, speed: speed};
        localStorage.setItem('target', JSON.stringify(this.target));
    }
    getTarget() {
        return JSON.parse(localStorage.getItem('target')) || {};
    }

    getDateKey(date = new Date()) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    getReadingLog() {    
        return JSON.parse(localStorage.getItem('readingLog')) || [];
    }
    addReadingTime(seconds) {
        const timeLog = this.getReadingLog();
        const todayKey = this.getDateKey();
        const today = timeLog.find((item) => item.date === todayKey);

        if (today) {
            today.seconds = today.seconds + +seconds;
        } else {
            const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
            const day = new Date().getDay();
            const weekday = weekdays[day];
            const hour = new Date().getHours();
            
            timeLog.push({
                date: todayKey,
                weekday: weekday,
                weekdayNum: day,
                seconds: +seconds,
                exactHour: +hour,
            });
        }

        localStorage.setItem('readingLog', JSON.stringify(timeLog));
    }
    isStrike() {
        let strike = 0;
        const day = new Date();
        const logs = this.getReadingLog();

        if (!this.hasReadToday()) {
            day.setDate(day.getDate() - 1);
        }
        while (logs.some((log) => log.date === this.getDateKey(day))) {
            strike++;
            day.setDate(day.getDate() - 1);
        }        
        return strike;
    }
    getTodayTime() {
        const timeLog = this.getReadingLog();
        const todayKey = this.getDateKey();
        const today = timeLog.find((item) => item.date === todayKey);

        if (today) {
            return today.seconds;
        }
        return 0;
    }

    hasReadToday() {
        return this.getTodayTime() > 0;
    }

    getTotalTime() {
        const timeLog = this.getReadingLog();
        let total = 0;
        for (const item of timeLog) {
            total = total + item.seconds;
        }
        return total;
    }


    uploadFavs(locale) {
        const favs = JSON.parse(localStorage.getItem('favorites')) || [];
        favs.map((fav) => {
            locale.insertAdjacentHTML("beforeend", fav.markup)
            for (const book of Array.from(document.querySelectorAll('.book-item'))) {
                if (fav.title === book.dataset.title) {                    
                    book.querySelector('.heart-check').checked = true;
                }
            } 
                
            
        });
    }
    uploadCurrents(locale) {
        const currents = JSON.parse(localStorage.getItem('currents')) || [];
        currents.map((current) => {
            locale.insertAdjacentHTML("beforeend", current.markup)
            for (const book of Array.from(document.querySelectorAll('.book-item'))) {
                if (current.title === book.dataset.title) {                    
                    book.querySelector('.clock-check').checked = true;
                }
            } 
                
            
        });
    }


    setCollection(data, key) {
        const stored = this.books.find((b) => b.title === data.title);
        if (!stored) return;
        if (this[key].some((i) => i.title === data.title)) return;
        data.token = stored.token;
        this[key].push(data);
        
        localStorage.setItem(key, (Array.isArray(this[key]) ? JSON.stringify(this[key]) : this[key]))
    }
    
    removeCollection(data, key) {
        this[key] = this[key].filter(item => item.title !== data.title);
        localStorage.setItem(key, JSON.stringify(this[key]))
        
    }


    removeFromQueue(book, item) {
        const title = book.title;
            for (let i = 0; i < this.queue.length; i++){
                if (this.queue[i].title === title) {
                    this.queue.splice(i, 1);
                    if (+this.queueTotalPages > 0) {
                        this.queueTotalPages -= +book.pages;
                    }
                } 
            }
            
            localStorage.setItem('queue', JSON.stringify(this.queue))
            localStorage.setItem('queueTotalPages', +this.queueTotalPages)
            document.querySelector('.collection-plans-end-before').innerHTML = this.getQueue();
            
    }
    setQueue(data) {
        if (this.queue.some(el => el.title === data.title)) return;
        this.queue.push(data);
        this.queueTotalPages += +data.pages;
        
        localStorage.setItem('queue', JSON.stringify(this.queue));
        localStorage.setItem('queueTotalPages', this.queueTotalPages);
    
        document.querySelector('.collection-plans-end-before').innerHTML = this.getQueue();
    }
    getQueue() {
        const queue = JSON.parse(localStorage.getItem('queue')) || [];
        const queueAllMarkup = queue.length > 0 ?
            `Залишилось прочитати ${+this.queueTotalPages} сторінок, завершите приблизно через
                <span class="end-date">
                    ${+this.queueTotalPages ? Math.round(+this.queueTotalPages / +this.target.speed) : 0} днів
                </span>
            ` : `Схоже, Ви не вказали чергу читання`;
        return queueAllMarkup;
    }
    uploadQueue(locale) {
        const queue = JSON.parse(localStorage.getItem('queue')) || [];
        if (queue) {
            document.querySelector('.target-pages').innerHTML = this.target.speed;

            queue.map((book) => {
            
                for (const item of Array.from(document.querySelectorAll('.book-item'))) {
                    if (book.title === item.dataset.title) {
                        item.querySelector('.clock-check').classList.add('queue');
                    }
                }

                if (locale === queueList) {
                    locale.insertAdjacentHTML("beforeend", book.queueMarkup)
                    
                } else {
                    locale.insertAdjacentHTML("beforeend", book.markup)

                }                
            });
        }
        document.querySelector('.collection-plans-end-before').innerHTML = this.getQueue();

    }


    addNote(note) {
        this.notes.push(note);
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }
    getNotes(token) {
        return this.notes.filter((note) => note.token === token).reverse() || [];
    }
    deleteBookNotes(id) {
        this.notes = this.notes.filter((note) => note.id !== id);
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    setProgress(token, page) {
        const book = this.books.find((item) => item.token === token);
        const current = this.currents.find((item) => item.token === token);
        const percent = Math.round(page / +book.pages * 100);
        book.currentPage = page;
        book.percent = percent;
        current.currentPage = page;
        current.percent = percent;
        localStorage.setItem('books', JSON.stringify(this.books));
        localStorage.setItem('currents', JSON.stringify(this.currents));
        if (+book.pages === page) {
            current.done = true;
            current.current = false;
            current.doneDate = this.getDateKey();
            this.setCollection(current, 'done');
            this.removeCollection(current, 'currents');
        }
        
    }
    uploadDone(locale) {
        const done = JSON.parse(localStorage.getItem('done')) || [];
        done.map((item) => {
            locale.insertAdjacentHTML("beforeend", item.markup)
        });
    }

    getTheme() {
        return localStorage.getItem('theme');
    }
    setTheme() {
        if (document.querySelector('.toggle').checked) {
            this.theme = 1;
        } else {
            this.theme = 0;
        }
        localStorage.setItem('theme', this.theme);
    }
}
export const storage = new LocalStorage();
export const books = storage.books;

