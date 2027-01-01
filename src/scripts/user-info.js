import { log } from 'firebase/firestore/pipelines';
import { db, ensureAuth } from './firebase-config.js';
import { doc, getDoc, setDoc } from 'firebase/firestore';

function getUserDocRef(uid) {
    return doc(db, 'users', uid);
}

export async function getTargetRemote() {
    const user = await ensureAuth();
    const snapshot = await getDoc(getUserDocRef(user.uid));

    if (!snapshot.exists()) return {};
    return snapshot.data().target || {};
}

export async function setTargetRemote(targetCount, speed) {
    const user = await ensureAuth();
    const target = { target: +targetCount, speed: +speed };
    
    await setDoc(getUserDocRef(user.uid), { target }, { merge: true });
    
    return target;
}

export async function getReadingLogRemote() {
    const user = await ensureAuth();
    const snapshot = await getDoc(getUserDocRef(user.uid));
    
    if (!snapshot.exists()) return [];
    return snapshot.data().readingLog || [];
}
export function getDateForWeekday(day) {
    const today = new Date(); 
    const todayDay = today.getDay(); 
    const diff = day - todayDay;

    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + diff);

    return targetDate;
}

export async function addReadingTimeRemote(seconds, day) {
    const user = await ensureAuth();
    const docRef = getUserDocRef(user.uid);
    
    const timeLog = await getReadingLogRemote();

    const targetDate = getDateForWeekday(day);
    const targetKey = getDateKey(targetDate);

    let entry = timeLog.find((item) => item.date === targetKey);

    if (entry) {
        entry.seconds = entry.seconds + +seconds;
    } else {
        const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
        
        timeLog.push({
            date: targetKey,
            weekday: weekdays[day],
            weekdayNum: day,
            seconds: +seconds,
            exactHour: new Date().getHours(),
        });
    }

    await setDoc(docRef, { readingLog: timeLog }, { merge: true });
    return timeLog;
}

export async function setReadingTimeRemote({date, weekdayNum, exactHour, minutes}) {
    const user = await ensureAuth();
    const docRef = getUserDocRef(user.uid);
    const timeLog = await getReadingLogRemote();
    const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const seconds = Math.round(+minutes * 60);

    let day = timeLog.find(day => day.date === date);
    if (day) {
        day.seconds = seconds;
        day.exactHour = exactHour;
    } else {
        timeLog.push({
            date,
            weekday: weekdays[weekdayNum],
            weekdayNum,
            seconds,
            exactHour
        })
    }
    await setDoc(docRef, { readingLog: timeLog }, { merge: true });
    return timeLog;
}
export function getDateKey(date = new Date()) {
    const d = date instanceof Date && !isNaN(date) ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}