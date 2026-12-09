import { storage } from "./storage"
import { slider, uploadCurrentSlides } from "./main-slider";
import { log10 } from "chart.js/helpers";
let totalPages = 0,
    speedForHour = 0,
    avgRate = 0,
    done = 0,
    remain = 0,
    rateCounter = 1;
const planTable = document.querySelector('.time-plan');
storage.books.map((
    book => {
        if (book.currentPage) {
            totalPages += +book.currentPage;
        }
        if (book.rating) {
            avgRate += +book.rating;
            rateCounter++
        };
        if (book.done) {
            done++;
        }
    }
))
avgRate = Math.round(avgRate / (rateCounter - 1)) || 0;
document.querySelector('.total-year-pages').textContent = totalPages;
document.querySelector('.avg-rate').textContent = avgRate;

const totalTime = +storage.getTotalTime() > 3600 ? `${Math.floor(+storage.getTotalTime() / 3600)} год. ${Math.floor(+storage.getTotalTime() % 3600 / 60)} хв.` : `${+storage.getTotalTime() / 60} хв.` ;
document.querySelector('.avg-speed').textContent = totalTime;


let target = storage.target.target;
remain = target ? target - done : 0;

document.querySelector('.current-remain').textContent = remain;
document.querySelector('.current-forecast').textContent = `Щоб встигнути, потрібно ${remain}`;
document.querySelector('.current-remain-small').textContent = `${done} прочитано · ${remain} попереду` ;
document.querySelector('.show-forecast').addEventListener('click', (event) => {
       
    slider(event);

})



const doneshelf = () => {
    const doneList = document.querySelector('.current-done-vs-remain');
    let markup = [];
    storage.books.map((book, i) => {
        if (book.done && book.pages < 300) {
            markup.push(`<li class="current-done "></li>`);
        } else if (book.done && book.pages > 300) {
            markup.push(`<li class="current-done done-avg"></li>`);
            
        } else if (book.done && book.pages > 500) {
            markup.push(`<li class="current-done done-big"></li>`);
        } else {
            markup.push(`<li class="current-done undone"></li>`);
        }
    })
    
    doneList.insertAdjacentHTML('beforeend', markup.join(""));
    
}
doneshelf();

const dayStrike = storage.isStrike() > 0 && storage.isStrike() <= 1 ? `${storage.isStrike()} день` : storage.isStrike() >= 2 && storage.isStrike() <= 4 ? `${storage.isStrike()} дні` : storage.isStrike() >= 10 ? `${storage.isStrike()} дні` : `${storage.isStrike()} днів`;
const todayTime =  storage.getTodayTime() > 3600 ? `${Math.floor(storage.getTodayTime() / 3600)} год. ${Math.floor(storage.getTodayTime() % 3600 / 60)} хв.` : storage.getTodayTime() > 60 ? `${Math.floor(storage.getTodayTime() / 60)} хв. ${storage.getTodayTime() % 60} c.` : 0;

const hasRead = storage.hasReadToday() ? `Вау! Сьогодні Ви читали протягом ${todayTime}` : "Сьогодні ще не читали.";
document.querySelector('.current-strike').textContent = dayStrike;
document.querySelector('.current-strike-comment').textContent = hasRead;

const fullWeek = Array.from(document.querySelector('.weak-strike').children);
export const readedOrNot = () => {
    const logs = storage.getReadingLog();
    const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const today = new Date().getDay();
    const strikeDays = +storage.isStrike();
    
    logs.map((log) => {
        
        if (log.weekday === weekdays[today]) {

            fullWeek[today].classList.add('done');
            if (strikeDays > 0) {
                for (let i = today; i > today - strikeDays && i >= 0; i--){  
                    if (fullWeek[i]) {
                        fullWeek[i].classList.add('done');
                    }
                }
            } 
        }
        
    })
}



let dayTime = "";

const rythmOfReading = () => {
    const todayTime = storage.getReadingLog();
    let timeIndex = 1;
    let exactDay = 0;
    let counterTime = 0;
    let favTime = [];
    todayTime.map(day => {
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
        const fullTable = planTable.querySelectorAll('tr');

        for (let i = 0; i < 8; i++){

            
            if (i === exactDay) {
                const rows = fullTable[timeIndex].children;
                
                const minutes = +day.seconds / 60;

                rows[i + 1].textContent = minutes;
                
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
    
}
rythmOfReading()
document.querySelector('.current-week-analytics-description').textContent = dayTime;