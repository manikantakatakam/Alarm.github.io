var hour = document.getElementById("hour");
var minute = document.getElementById("minute");
var second = document.getElementById("second");
var display = document.getElementById("display");

/**
 * Normalizes time string to HH:mm:ss format.
 * @param {string} timeStr - Time string (e.g., "8:5" or "08:05:00")
 * @returns {string} Normalized time string "08:05:00"
 */
const normalizeTime = (timeStr) => {
    if (!timeStr) return "00:00:00";
    const parts = timeStr.split(':');
    return parts.map(part => part.padStart(2, '0')).concat(Array(3 - parts.length).fill('00')).slice(0, 3).join(':');
};

// O(1) cache for alarm lookups
const alarmsCache = new Map();

const audio = new Audio("media/audio.mp3");
audio.loop = true;

const add_BTN = document.getElementById("add_alarm");
const alarmlist = document.querySelector(".list");
const input = document.getElementById("timeInput");
const notify = document.querySelector(".alarm_on_off")

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    const d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();

    // O(1) Lookup for alarm matching current time
    const currentTimeStr = normalizeTime(`${h}:${m}:${s}`);
    const alarm_object = alarmsCache.get(currentTimeStr);

    if (alarm_object && !alarm_object.completed) {
        audio.play();
        notify.classList.toggle("off");
        notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
        toggleBell_localStorage(currentTimeStr);
    }

    // here updating time in display
    display.innerHTML = ` ${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}`
    hour.style.transform = `rotate(${(h == 12 ? 12 : h % 12) * 30 + Math.floor(m / 16) * 6}deg)`;
    minute.style.transform = `rotate(${m * 6}deg)`;
    second.style.transform = `rotate(${s * 6}deg)`;
}
//************ add alarm to unorderedList****************************
function addToAlarmArray(task) {

    const list = document.createElement("li");
    var temp = task.time.split(":"); //convert time to an array

    list.innerHTML = `
    <label for="">${(temp[0] == 12 || temp[0] == 0) ? 12 : temp[0] % 12} : ${temp[1]} : ${temp[2]} ${temp[0] >= 12 ? "PM" : "AM"}</label>
    <i class="bi bi-bell-fill toggle" data-id="${task.time}"></i>
    <i class="bi bi-bell-slash-fill toggle off" data-id="${task.time}"></i>
    <i class="bi bi-trash delete" data-id="${task.time}"></i>
    `    ;
    alarmlist.append(list);

    if (task.completed) {  // since this function is also called from renderList function ,(it can be a completed alarm)
        toggleBell_icon(task.time);
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {

    // O(1) DOM access using attribute selector
    const bell = document.querySelector(`.bi-bell-fill[data-id="${pass}"]`);
    const bell_Off = document.querySelector(`.bi-bell-slash-fill[data-id="${pass}"]`);

    if (bell && bell_Off) {
        bell.classList.toggle("off");
        bell_Off.classList.toggle("off");
    }
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {

    const currentTask = alarmsCache.get(KEY);
    if (currentTask) {
        currentTask.completed = !currentTask.completed;
        localStorage.setItem(KEY, JSON.stringify(currentTask));
        toggleBell_icon(KEY);
    }
}

//********************* Render List **********************************
function renderList() {
    alarmlist.innerHTML = '';
    for (let i = 0; i < localStorage.length; i++) {
        var pass = localStorage.getItem(localStorage.key(i));
        if (pass !== 'W' && pass !== 'F') {  // localStorage is storing data for IMDb also;
            addToAlarmArray(JSON.parse(pass));
        }
    }
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        const id = target.dataset.id;
        localStorage.removeItem(id);
        alarmsCache.delete(id);

        // O(1) DOM removal instead of O(N) renderList
        const listItem = target.closest('li');
        if (listItem) {
            listItem.remove();
        }

        console.log("Alarm Has Been Successfully Deleted");
        return;

    } else if (target.classList.contains('toggle')) {
        toggleBell_localStorage(target.dataset.id);
        console.log("Alarm Has Been Toggled Successfully");
        return;
    }
}

//**************** Check is alarm already exist ??? *********************
function check_validity(task) {

    if (!alarmsCache.has(task.time)) {
        localStorage.setItem(task.time, JSON.stringify(task));
        alarmsCache.set(task.time, task);
        addToAlarmArray(task);
        console.log("Alarm Has Been Added Successfully ");
    } else {
        console.log("Alarm Already Exist")
    }
}

//*****************add Alarm Helper Function******************************
function addAlarmHelperFunction() {
    const normalizedTime = normalizeTime(input.value);
    const task = {
        time: normalizedTime,
        completed: false,
    };
    check_validity(task);
    input.value = "00:00:00";
}

//************** add new alarm both the function *************
function addBtnFunction(event) {
    event.preventDefault();
    addAlarmHelperFunction();
}
function handleInputKeypress(e) {
    if (e.key === "Enter")
        addAlarmHelperFunction();
}

//**************EVeNT LISTENER***************************************
add_BTN.addEventListener('click', addBtnFunction);
input.addEventListener("keyup", handleInputKeypress);
document.addEventListener('click', handleClickListener);

//****************** Alarm off btn ********************************
notify.addEventListener('click', () => {
    notify.classList.toggle('off');
    notify.innerHTML = '';
    audio.pause();
})

// initialising previous saved alarm time*****************************
function initialising() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
    }

    for (const key of keys) {
        const pass = localStorage.getItem(key);
        // Filter out IMDb data or empty entries (Original logic checked value for 'W'/'F')
        if (key !== 'W' && key !== 'F' && pass !== 'W' && pass !== 'F' && pass) {
            try {
                const alarm = JSON.parse(pass);

                // Ensure it's a valid alarm object before migration/caching
                if (alarm && alarm.time) {
                    const normalizedKey = normalizeTime(key);

                    // Migration: If key is not normalized, update localStorage
                    if (key !== normalizedKey) {
                        localStorage.removeItem(key);
                        alarm.time = normalizedKey;
                        localStorage.setItem(normalizedKey, JSON.stringify(alarm));
                    }

                    alarmsCache.set(normalizedKey, alarm);
                    addToAlarmArray(alarm);
                }
            } catch (e) {
                console.error("Error parsing alarm data", e);
            }
        }
    }
}

initialising();

// now timer***********************************************************
setInterval(() => {
    setTime();
}, 1000);

//since setInterval start after 1s
setTime();
