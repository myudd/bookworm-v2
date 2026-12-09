import { storage } from "./storage.js";
import { date } from "./targets.js";



export const stopwatcher = document.querySelector('.stopwatch-wrapper');
export const stopwatchForm = document.querySelector('.stopwatch-form');

let timer = null;
let milliseconds = 0;
let seconds = 0;
let minutes = 0;
let hours = 0;
let displayedSeconds = 0;
let displayedMinutes = 0;
let displayedHours = 0;
let clicked = false;

export const stopwatch = () => {
  ++milliseconds;
  increaseMilliseconds();
  increaseSeconds();
  increaseHours();
  if (seconds < 10) {
    displayedSeconds = "0" + seconds.toString();
  } else {
    displayedSeconds = seconds;
  }
  if (minutes < 10) {
    displayedMinutes = "0" + minutes.toString();
  } else {
    displayedMinutes = minutes;
  }
  if (hours < 10) {
    displayedHours = "0" + hours.toString();
  } else {
    displayedHours = hours;
  }

  document.getElementById("display").innerHTML =
    displayedHours +
    ":" +
    displayedMinutes +
    ":" +
    displayedSeconds;
}
let readingTime = 0;

const increaseMilliseconds = () => {
  if (milliseconds / 100 == 1) {
    milliseconds -= 100;
    ++seconds;
  }
}

const increaseSeconds = () => {
  if (seconds / 60 == 1) {
    seconds -= 60;
    minutes += 1;
  }
}

const increaseHours = () => {
  if (minutes / 60 == 1) {
    minutes -= 60;
    hours += 1;
  }
}

const start = () => {
  if (clicked == false) {
    timer = window.setInterval(stopwatch, 10);
    clicked = true;
  }
}

const stop = () => {
  
  readingTime = hours ? ((hours * 60 + minutes) * 60 + seconds) : minutes && !hours ? (minutes * 60 + seconds) : seconds;
  
  if (clicked == true) {
    if (clicked == true) {
      window.clearInterval(timer);
      clicked = false;
    }
    return readingTime;
  }
}
  const stopManual = () => {
    readingTime = (+hoursField.value * 60 + +minutesField.value) * 60;
    
    if (clicked == true) {
      window.clearInterval(timer);
      clicked = false;
    }
    return readingTime;
  }
  const reset = () => {
    seconds = 0;
    minutes = 0;
    hours = 0;
    document.getElementById('display').innerHTML = "00:00:00";
    window.clearInterval(timer);
    clicked = false;
  }
  const startBtn = document.querySelector('#start'),
    stopBtn = document.querySelector('#stop'),
    resetBtn = document.querySelector('#reset'),
    hoursField = document.querySelector('#hours'),
    minutesField = document.querySelector('#minutes');

  const stopwatcherEvents = (event) => {
    if (event.type === "click") {
      if (event.target.closest('#start')) {
        resetBtn.classList.remove('active');
        if (!startBtn.classList.contains('active')) {
          startBtn.classList.add('active');
          stopBtn.classList.remove('active');
          start();
        } else {
          stopBtn.classList.add('active');
          startBtn.classList.remove('active');
          stop();
        }
        
      } else if (event.target.closest('#stop')) {
        
        
        resetBtn.classList.remove('active');
        
        if (!stopBtn.classList.contains('active')) {
          stop();
          startBtn.classList.remove('active');
          stopBtn.classList.add('active');
        } else {
          startBtn.classList.add('active');
          stopBtn.classList.remove('active');
          start();
        }

      } else if (event.target.closest('#reset')) {
        reset();
        stopBtn.classList.remove('active');
        startBtn.classList.remove('active');
        resetBtn.classList.add('active');
      } else if (event.target.closest('.minimize-timer')) {
        stopwatcher.classList.remove('active');
      } else if (event.target.closest('.add-book-close')) {
        stop();
        stopwatcher.classList.remove('active');
      }
    } else if (event.type === "change") {
      if (document.querySelector('#manual-time').checked) {
        hoursField.removeAttribute('disabled');
        minutesField.removeAttribute('disabled');
      } else if (!document.querySelector('#manual-time').checked) {
        hoursField.setAttribute('disabled', true);
        minutesField.setAttribute('disabled', true);
      }
    } else if (event.type === "submit") {
      event.preventDefault();
      if (minutesField.value || hoursField.value) {
        stopManual();

      } else {
        stop();
      }
      storage.addReadingTime(readingTime);
      stopwatcher.classList.remove('active');
      reset();
    }
  }
  stopwatchForm.addEventListener('submit', (event) => {
    stopwatcherEvents(event);
  })
  stopwatchForm.addEventListener('change', (event) => {
    stopwatcherEvents(event);
  })
  stopwatcher.addEventListener('click', (event) => {
    stopwatcherEvents(event);
  })
