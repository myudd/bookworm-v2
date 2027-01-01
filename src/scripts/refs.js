
export const refs = {
    shelves: [
        document.querySelector('.already-book-items'),
        document.querySelector('.current-book-items'),
        document.querySelector('.want-to-read-book-items'),
        document.querySelector('.favorites-shelf')
    ],
    targetShelf(key) {
        return this.shelves.find(elem => elem.classList.value.includes(key));        
    },
    loader: document.querySelector('.loader'),
    formModal: document.querySelector('.note-form-modal'),
    listModal: document.querySelector('.notes-list-modal'),
    noteForm: document.querySelector('.note-form-modal').querySelector('.note-form'),
    textField: document.querySelector('.note-form-modal').querySelector('.note-form').elements.text,
    pageField: document.querySelector('.note-form-modal').querySelector('.note-form').elements.page,
    error: document.querySelector('.note-form-modal').querySelector('.note-form').querySelector('.note-error'),
    counter: document.querySelector('.note-form-modal').querySelector('.note-form').querySelector('.note-counter'),
    bookName: document.querySelector('.note-form-modal').querySelector('.note-form').querySelector('.note-for-book'),
    noteDate: document.querySelector('.note-form-modal').querySelector('.note-form').querySelector('.note-date'),
    listTitle: document.querySelector('.notes-list-modal').querySelector('.note-modal-sub'),
    list: document.querySelector('.notes-list-modal').querySelector('.notes-list'),
    empty: document.querySelector('.notes-list-modal').querySelector('.notes-empty'),
    
    noteDetailsDate: document.querySelector('.current-item-highlight'),
    noteDetailsText : document.querySelector('.current-book-quote'),

    searchSuggestions: document.querySelector('.search-suggestions'),
    modalAddNew: document.querySelector('.modal-add-new'),
    formResetBtn: document.querySelector('.form-reset-btn'),
    additionalForm: document.querySelector('.add-book-details'),
    addForm: document.querySelector('.modal-add-new').querySelector('.form-add-new'),
    title: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.title,
    author: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.author,
    pages: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.pages,
    dates: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.calendar,
    rating: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.starlike,
    reading: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.reading,
    dateHidden: document.querySelector('.modal-add-new').querySelector('.add-book-details').elements.date,

    targetForm: document.querySelector('.targets-form'),
    targets: document.querySelector('.targets'),
    targetCount: document.querySelector('#year-target'),
    speedCount: document.querySelector('#pages-target'),
    currentYear: document.querySelector('.current-year'),

    stopwatcher: document.querySelector('.stopwatch-wrapper'),
    stopwatchForm: document.querySelector('.stopwatch-form'),

    footerNext: document.querySelector('.footer-next-slide'),
    footerPrev: document.querySelector('.footer-prev-slide'),
    totalSlides: document.querySelectorAll('.main-slide-item'),
    footerNav: document.querySelector('.footer-nav'),
    footerNavItem: document.querySelectorAll('.footer-nav-item'),
    swiperContainer: document.querySelector('.main-swiper'),

    currentBookActive: document.querySelector('.current-book-info.active'),
    currentPageSlider: document.querySelector('.current-page'),
    currentContainer: document.querySelectorAll('.current-books-swiper'),
    shelvesWrapper: document.querySelector('.collection-shelves'),

    allCurrentBooks: Array.from(document.querySelectorAll('.book-for-now')).flatMap(
        container => Array.from(container.querySelectorAll('.current-book-info'))
    ),

    navList: document.querySelector('.nav-list'),
    allBookPages: document.querySelector('.all-pages'),

    favHeart: document.querySelector('.new-book-is-fav'),
    addBookFormClose: document.querySelector('.add-book-close'),

    startBtn: document.querySelector('#start'),
    timeContinue: document.querySelector('#timeContinue'),
    stopBtn: document.querySelector('#stop'),
    resetBtn: document.querySelector('#reset'),
    hoursField: document.querySelector('#hours'),
    minutesField: document.querySelector('#minutes'),

    progressWrapper: document.querySelector('.progress-modal'),
    progressForm: document.querySelector('.progress-modal').querySelector('.progress-form'),
    pageInput: document.querySelector('.progress-modal').querySelector('.progress-form').elements.page,
    progressBook: document.querySelector('.progress-modal').querySelector('.progress-form').querySelector('.progress-this-book'),
    progressTotal: document.querySelector('.progress-modal').querySelector('.progress-form').querySelector('.progress-total'),

    prognosesBlock: document.querySelector('.reading-prognoses'),
    dateEndPrognose: document.querySelector('.reading-prognoses').querySelector('.now-reading-end'),
    titlePrognose: document.querySelector('.reading-prognoses').querySelector('.subheadline-highlight'),
    pagesPerDay: document.querySelector('.reading-prognoses').querySelector('.current-pages-per-day'),
    dateAmount: document.querySelector('.reading-prognoses').querySelector('.now-reading-small-highlights'),

    queueList: document.querySelector('.collection-plans-list'),

    shelf: document.querySelector('.full-collection'),
    shelfMenu: document.querySelector('.menu-shelves-list'),


    allShelves: Array.from(document.querySelector('.full-collection').querySelectorAll('.shelves-item')),
    listsWrap: document.querySelectorAll('.shelves-item'),
    actions: document.querySelector('.what-to-do'),

    nowBlocks: document.querySelectorAll('.book-for-now'),
    queueWantto: document.querySelector('.want-to-read-shelf'),
    queueWrap: document.querySelector('.plans-to-read'),

    getAllBooks() {
        return document.querySelectorAll('.book-item')
    },

    collectionPlansItem: document.querySelectorAll('.collection-plans-item'),
    planTable: document.querySelector('.time-plan'),
    timeEditWrapper: document.querySelector('.time-edit-modal'),
    timeEditForm: document.querySelector('.time-edit-form'),
    timeEditText: document.querySelector('.time-edit'),

    totalPagesItem: document.querySelector('.total-year-pages'),
    avgRateItem: document.querySelector('.avg-rate'),
    avgTimeItem: document.querySelector('.avg-speed'),
    currentRemain: document.querySelector('.current-remain'),
    currentForecast: document.querySelector('.current-forecast'),
    currentRemainDetails: document.querySelector('.current-remain-small'),
    forecastItem: document.querySelector('.show-forecast'),

    fullWeek: Array.from(document.querySelector('.weak-strike').children),
    displayTime: document.querySelector('#display'),
    currentStrike: document.querySelector('.current-strike'),
    currentStrikeComment: document.querySelector('.current-strike-comment'),

    doneList: document.querySelector('.current-done-vs-remain'),
    currentWeekTableText: document.querySelector('.current-week-analytics-description'),

    formNew: document.querySelector('.form-add-new'),
    themeToggler: document.querySelector('.toggle'),
    analyticBtn: document.querySelector('.user-analytics'),

    addBookBtn: document.querySelector('.add-book'),
    timerBtn: document.querySelector('.main-timer'),
    plansEnd: document.querySelector('.collection-plans-end-before'),
    manualTime: document.querySelector('#manual-time'),
    
    genresChart: document.getElementById('acquisitions-genres'),
    countsChart: document.getElementById('acquisitions-month'),

    recomendModal: document.querySelector('.recomend-modal'),


};