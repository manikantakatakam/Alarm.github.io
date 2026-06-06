var hour = document.getElementById("hour");
var minute = document.getElementById("minute");
var second = document.getElementById("second");
var display = document.getElementById("display");

// In-memory cache for O(1) alarm lookups
const alarmsCache = new Map();

/**
 * Normalizes time string to HH:MM:SS format.
 * Ensures consistent keys for alarmsCache and localStorage.
 */
function normalizeTime(timeString) {
    if (!timeString) return "00:00:00";
    const parts = timeString.split(':');
    while (parts.length < 3) parts.push("00");
    return parts.map(p => p.padStart(2, '0')).join(':');
}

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

    // O(1) cache lookup for the current second
    const currentTimeString = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const alarm_object = alarmsCache.get(currentTimeString);

    if (alarm_object && !alarm_object.completed) {
        audio.play();
        notify.classList.toggle("off");
        notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
        toggleBell_localStorage(currentTimeString);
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
        toggleBell_icon(task.time); // (line no- 62)
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {

    var bell = document.querySelectorAll(".bi-bell-fill");
    var bell_Off = document.querySelectorAll(".bi-bell-slash-fill");

    for (let i = 0; i < bell.length; i++) {
        if (bell[i].dataset.id == pass) {
            bell[i].classList.toggle("off");
            bell_Off[i].classList.toggle("off");
        }
    }
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {
    const normalizedKey = normalizeTime(KEY);
    let currentTask = JSON.parse(localStorage.getItem(normalizedKey));
    currentTask.completed = !currentTask.completed;

    localStorage.setItem(normalizedKey, JSON.stringify(currentTask));
    alarmsCache.set(normalizedKey, currentTask); // Update cache
    toggleBell_icon(normalizedKey);
}

//********************* Render List **********************************
function renderList() {
    alarmlist.innerHTML = '';
    alarmsCache.clear();
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        var pass = localStorage.getItem(key);
        if (pass && key !== 'W' && key !== 'F' && pass !== 'W' && pass !== 'F') {
            const alarm = JSON.parse(pass);
            const normalizedTime = normalizeTime(alarm.time);
            alarmsCache.set(normalizedTime, alarm);
            addToAlarmArray(alarm);
        }
    }
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        const id = normalizeTime(target.dataset.id);
        localStorage.removeItem(id);
        alarmsCache.delete(id); // Update cache
        console.log("Alarm Has Been Successfully Deleted");
        renderList();
        return;

    } else if (target.classList.contains('toggle')) {
        toggleBell_localStorage(target.dataset.id);
        console.log("Alarm Has Been Toggled Successfully");
        return;
    }
}

//**************** Check is alarm already exist ??? *********************
function check_validity(task) {
    const normalizedTime = normalizeTime(task.time);
    task.time = normalizedTime;

    if (!alarmsCache.has(normalizedTime)) {
        localStorage.setItem(normalizedTime, JSON.stringify(task));
        alarmsCache.set(normalizedTime, task); // Update cache
        addToAlarmArray(task);
        console.log("Alarm Has Been Added Successfully ");
    } else {
        console.log("Alarm Already Exist")
    }
}

//*****************add Alarm Helper Function******************************
function addAlarmHelperFunction() {
    const task = {
        time: normalizeTime(input.value),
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
    // Clear cache to avoid duplicates if called multiple times
    alarmsCache.clear();
    let n = localStorage.length;
    // We need to collect keys first because we might modify localStorage during normalization
    const keys = [];
    for (let i = 0; i < n; i++) {
        keys.push(localStorage.key(i));
    }

    for (let key of keys) {
        var pass = localStorage.getItem(key);
        if (pass && key !== 'W' && key !== 'F' && pass !== 'W' && pass !== 'F') {
            try {
                var alarm = JSON.parse(pass);
                var normalizedTime = normalizeTime(alarm.time);

                // Migrate legacy non-normalized keys if necessary
                if (key !== normalizedTime) {
                    localStorage.removeItem(key);
                    alarm.time = normalizedTime;
                    localStorage.setItem(normalizedTime, JSON.stringify(alarm));
                }

                alarmsCache.set(normalizedTime, alarm);
                addToAlarmArray(alarm);
            } catch (e) {
                console.error("Error parsing alarm data for key:", key, e);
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
