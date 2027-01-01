import { storage } from "./storage"
import { log10 } from "chart.js/helpers";
import { refs } from "./refs.js";
import {
    getTargetRemote,
    getReadingLogRemote,
    addReadingTimeRemote,
    getDateKey,
    setReadingTimeRemote,
    getDateForWeekday
} from "./user-info.js"
import { fetchBooksRemote } from "./get-books-from-api.js";
import { makeActive, makeUnactive } from "./helpers.js";

let totalPages = 0,
    speedForHour = 0,
    avgRate = 0,
    done = 0,
    remain = 0,
    rateCounter = 1;


let target;
const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const timeVariants = {
    1: { name: 'Ранок', hour: 8 },
    2: { name: 'День', hour: 13},
    3: { name: 'Вечір', hour: 18},
    4: { name: 'Ніч', hour: 22},
}


export function hasReadingOnDate(allTime, date) {
    const key = getDateKey(date);
    const entry = allTime.find((item) => item.date === key);
    return !!entry && entry.seconds > 0;
}


export function getTotalTime(timeLog) {
    return timeLog.reduce((sum, item) => sum + item.seconds, 0);
}

export function getTodayTimelog(allTime) {
    const todayKey = getDateKey();
    const today = allTime.find((item) => item.date === todayKey);
    
    return { today: today ? today.seconds : 0, todayKey };
}
export function isStrike(allTime) {
    let strike = 0;
    const day = new Date();

    if (!hasReadingOnDate(allTime, day)) {
        day.setDate(day.getDate() - 1);
    }
    while (allTime.some((log) => log.date === getDateKey(day) && log.seconds > 0)) {
        strike++;
        day.setDate(day.getDate() - 1);
    }
    return strike;
}

export function getCurrentWeekDates() {
    const today = new Date();
    const todayDay = today.getDay();
    const mondayOffset = todayDay === 0 ? -6 : 1 - todayDay;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        weekDates.push(d);
    }
    return weekDates;
}

function formatSeconds(totalTime) {
    if (totalTime > 3600) {
        return `${Math.floor(totalTime / 3600)} год. 
        ${Math.floor((totalTime % 3600) / 60)} хв.`;
    }
    if (totalTime > 60) {
        return `${Math.floor(totalTime / 60)} хв.`;
    }
    return `${totalTime} c.`;
}

function strikeLabel(strike) {
    if (strike === 1) {
        return `${strike} день`;
    }
        
    if (strike >= 2 && strike <= 4){
        return `${strike} дні`
    };
    return `${strike} днів`;
}

export async function renderReadingStats() {
    const allTime = await getReadingLogRemote()


    const totalTime = allTime.reduce((acc, t) => acc + (+t.seconds || 0), 0);
    refs.avgTimeItem.textContent = formatSeconds(totalTime);

    const { today } = getTodayTimelog(allTime);
    const todayTimeText = today > 0 ? formatSeconds(today) : '0 хв.';

    const hasRead = hasReadingOnDate(allTime, new Date());
    
    refs.currentStrikeComment.textContent = hasRead
        ? `Вау! Сьогодні Ви читали протягом ${todayTimeText}`
        : "Сьогодні ще не читали.";

    const strike = isStrike(allTime);
    refs.currentStrike.textContent = strikeLabel(strike);
}

export async function readedOrNot() {
    const allTime = await getReadingLogRemote();


    const weekDates = getCurrentWeekDates();

    refs.fullWeek.forEach((el) => el.classList.remove('done'));
    Array.from(refs.stopwatchForm.elements.weakday).forEach((el) => el.classList.remove('done'));

    weekDates.forEach((date) => {
        const weekdayNum = date.getDay();        
        if (hasReadingOnDate(allTime, date)) {
            
            if (refs.fullWeek[weekdayNum]) {
                refs.fullWeek[weekdayNum].classList.add('done');
                refs.stopwatchForm.elements.weakday[weekdayNum].classList.add('done');

            }
        }
    });
}

export async function updInfoAnalytics() {
    const target = await getTargetRemote();
    const books = await fetchBooksRemote();
    
    let totalPages = 0,
        avgRate = 0,
        done = 0,
        rateCounter = 0;

    books.forEach((book) => {
        if (book.currentPage) totalPages += +book.currentPage;
        if (book.rating) {
            avgRate += +book.rating;
            rateCounter++;
        }
        if (book.done) done++;
    });

    const remain = target.target ? target.target - done : 0;
    avgRate = rateCounter > 0 ? Math.round(avgRate / rateCounter) : 0;

    refs.totalPagesItem.textContent = totalPages;
    refs.avgRateItem.textContent = avgRate;
    refs.currentRemain.textContent = remain;
    refs.currentForecast.textContent = `Щоб встигнути, потрібно ${remain}`;
    refs.currentRemainDetails.textContent = `${done} прочитано · ${remain} попереду`;
}

export async function doneshelf() {
    const books = await fetchBooksRemote();
    refs.doneList.innerHTML = ''; 
    const markup = [];
    books.map((book) => {
        if (book.done && book.pages < 300){
            markup.push(`<li class="current-done"></li>`);
        } else if (book.done && book.pages > 500){
            markup.push(`<li class="current-done done-big"></li>`)
        }
        else if (book.done && book.pages > 300) {

            markup.push(`<li class="current-done done-avg"></li>`)
        }            
        else {
             markup.push(`<li class="current-done undone"></li>`);
        };
    });


    refs.doneList.insertAdjacentHTML('beforeend', markup.join(''));
}



let dayTime = "";

export const rythmOfReading = async() => {
    const allTime = await getReadingLogRemote();

    

    const fullTable = refs.planTable.querySelectorAll('tr');

    refs.planTable.querySelectorAll('td').forEach(td => {
        td.classList.remove('deep', 'light', 'lighter', 'lightest')
    })

    for (let timeIndex = 1; timeIndex <= 4; timeIndex++){
        const row = fullTable[timeIndex];
        for (let weekdayNum = 0; weekdayNum < 7; weekdayNum++){
            const cell = row.children[weekdayNum + 1];
            cell.dataset.weekdayNum = weekdayNum;
            cell.dataset.timeIndex = timeIndex;
            delete cell.dataset.date;
            delete cell.dataset.seconds;
        }
    }

    let timeIndex = 1;
    let exactDay = 0;
    let counterTime = 0;
    let favTime = [];

    allTime.map(day => {
        if (day.exactHour >= 5 && day.exactHour <= 10) {
            timeIndex = 1;
            
        } else if (day.exactHour >= 11 && day.exactHour <= 16) {
            timeIndex = 2;
            
        } else if (day.exactHour >= 17 && day.exactHour <= 20) {
            timeIndex = 3;
            
        } else if(day.exactHour >= 21 || (day.exactHour >= 0 && day.exactHour <= 5) ) {
            timeIndex = 4;
        }
        exactDay = day.weekdayNum;

        favTime.push(day.exactHour);

        for (let i = 0; i < 8; i++){

            
            if (i === +exactDay) {
                
                const rows = fullTable[timeIndex].children;
                const minutes = Math.floor(+day.seconds / 60);

                rows[i + 1].textContent = minutes;
                rows[i + 1].dataset.date = day.date;
                rows[i + 1].dataset.seconds = day.seconds;
                rows[i + 1].dataset.exactHour = day.exactHour;
                
                if (minutes >= 90) {
                    rows[i+1].classList.add('deep')
                } else if (minutes >= 60) {
                    rows[i+1].classList.add('light')
                } else if (minutes >= 30) {
                    rows[i+1].classList.add('lighter')
                }
                else if (minutes >= 10) {
                    rows[i+1].classList.add('lightest')
                }
            }
        }
        counterTime = day.exactHour;
        
        
    })
    if (favTime.length === 0) return;
    for (let i = 0; i < favTime.length; i++) { 
        for (let j = 0; j < favTime.length; j++) { 
            if (i !== j) { 
                if (favTime[i] === favTime[j]) { 
                    counterTime = favTime[i];
                    
                    break;
                }
            }
        }
        if (counterTime > 0) {
            break;
        }
    }
    
    switch (timeIndex) {
        case 4:
            dayTime = `Найкраще вікно для читання — ніч ${counterTime}:00. Тоді Ви читаєте більше, ніж у решту дня.`;
            break;
        case 3:
            dayTime = `Найкраще вікно для читання — вечір ${counterTime}:00. Тоді Ви читаєте більше, ніж у решту дня.`;
            break;
        case 2:
            dayTime = `Найкраще вікно для читання — день ${counterTime}:00. Тоді Ви читаєте більше, ніж у решту дня.`;
            break;
        case 1:
            dayTime = `Найкраще вікно для читання — ранок ${counterTime}:00. Тоді Ви читаєте більше, ніж у решту дня.`;
            break;
    
        default:
            dayTime = "Схоже, Ви ще не додавали час читання"
            break;
    }
    refs.currentWeekTableText.textContent = dayTime;
    
}

let cellForEdit = null;
function editTimeInTable(cell) {
    const weekdayNum = +cell.dataset.weekdayNum;
    const timeIndex = +cell.dataset.timeIndex;
    const hasTime = cell.dataset.date !== undefined;
    const date = hasTime ? cell.dataset.date : getDateKey(getDateForWeekday(weekdayNum));
    const minutes = hasTime ? Math.floor(+cell.dataset.seconds / 60) : 0;
    cellForEdit = { date, weekdayNum, timeIndex };
    
    refs.timeEditText = `${weekdays[weekdayNum]}, ${timeVariants[timeIndex].name}`;
    refs.timeEditForm.elements.minutes.value = minutes;
    makeActive(refs.timeEditWrapper);
}

refs.planTable.addEventListener('click', (event) => {
    const cell = event.target.closest('td');
    if (!cell ||
        cell.dataset.weekdayNum === undefined) return;
    if (cell.dataset.weekdayNum > new Date().getDay()) {
        alert('Упс... Схоже, цей день в поточному тижні ще не настав.');
        return;
    }
    editTimeInTable(cell);
})

refs.timeEditWrapper.addEventListener('click', (event) => {
    if (event.target.dataset.noteActs !== 'cancel' &&
        event.target.dataset.noteActs !== 'close' &&
        event.target !== event.currentTarget
    ) return;
    refs.timeEditForm.reset();
    makeUnactive(refs.timeEditWrapper)
})

refs.timeEditForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const minutes = +refs.timeEditForm.elements.minutes.value;
    await setReadingTimeRemote({
        date: cellForEdit.date,
        weekdayNum: cellForEdit.weekdayNum,
        exactHour: timeVariants[cellForEdit.timeIndex].hour,
        minutes
    })
    makeUnactive(refs.timeEditWrapper);
    await renderFullAnalytics();
})

export async function renderFullAnalytics() {
    await Promise.all([
        renderReadingStats(),
        readedOrNot(),
        updInfoAnalytics(),
        doneshelf(),
        rythmOfReading(),
    ]);
}