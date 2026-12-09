import { storage } from "./storage.js";

export const date = new Date();

const year = date.getFullYear(),
    targetForm = document.querySelector('.targets-form'),
    targets = document.querySelector('.targets'),
    targetCount = document.querySelector('#year-target'),
    speedCount = document.querySelector('#pages-target');
document.querySelector('.current-year').innerHTML = year;

targetForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const target = +targetCount.value.trim();
        const speed = +speedCount.value.trim();
        if (target > 0 && speed > 0) {
            
            if (target > 2000 || speed > 1000) {
                alert('Схоже, Ваша ціль нереальна');
            } else {
                storage.setTarget(target, speed);
                document.querySelector('.targets').classList.toggle('active');
                targetForm.reset();
            }
            
        } else {
            alert('Введіть кількість');
        }
        
})

targets.addEventListener('click', (event) => {
    if (event.target.closest('.add-book-close')) {
        const target = storage.getTarget();

        if (target.target) {
            document.querySelector('.targets').classList.remove('active');
        } else {
            alert('Упс! Схоже Ви не вказали ціль')
        }
    } 
    
})