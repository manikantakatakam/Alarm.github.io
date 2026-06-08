var hour = document.getElementById("hour");
var minute = document.getElementById("minute");
var second = document.getElementById("second");
var display = document.getElementById("display");

const audio = new Audio("media/audio.mp3");
audio.loop = true;

const add_BTN = document.getElementById("add_alarm");
const alarmlist = document.querySelector(".list");
const input = document.getElementById("timeInput");
const notify = document.querySelector(".alarm_on_off")

// In-memory cache for O(1) alarm lookups
const alarmsCache = new Map();

/**
 * Normalizes time string to HH:MM:SS format
 * @param {string} time - Time string (e.g., "9:5" or "09:05:00")
 * @returns {string} - Normalized HH:MM:SS string
 */
function normalizeTime(time) {
    if (!time) return "00:00:00";
    const parts = time.split(':');
    const h = parts[0] ? parts[0].padStart(2, '0') : '00';
    const m = parts[1] ? parts[1].padStart(2, '0') : '00';
    const s = parts[2] ? parts[2].padStart(2, '0') : '00';
    return `${h}:${m}:${s}`;
}

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    const d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();

    // O(1) lookup using normalized time string
    const currentTime = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    const alarm_object = alarmsCache.get(currentTime);

    if (alarm_object && !alarm_object.completed) {
        audio.play();
        notify.classList.toggle("off");
        notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
        toggleBell_localStorage(currentTime);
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
    // O(1) DOM retrieval using targeted attribute selector
    const bell = document.querySelector(`.bi-bell-fill[data-id="${pass}"]`);
    const bell_Off = document.querySelector(`.bi-bell-slash-fill[data-id="${pass}"]`);

    if (bell && bell_Off) {
        bell.classList.toggle("off");
        bell_Off.classList.toggle("off");
    }
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {

    const normalizedKey = normalizeTime(KEY);
    let currentTask = JSON.parse(localStorage.getItem(KEY)) || alarmsCache.get(normalizedKey);

    if (currentTask) {
        currentTask.completed = !currentTask.completed;
        localStorage.setItem(KEY, JSON.stringify(currentTask));
        alarmsCache.set(normalizedKey, currentTask);
        toggleBell_icon(KEY);
    }
}

//********************* Render List **********************************
function renderList() {
    alarmlist.innerHTML = '';
    // We maintain alarmsCache during renderList to ensure it's always in sync
    alarmsCache.clear();
    for (let i = 0; i < localStorage.length; i++) {
        var pass = localStorage.getItem(localStorage.key(i));
        if (pass !== 'W' && pass !== 'F') {  // localStorage is storing data for IMDb also;
            const alarm_object = JSON.parse(pass);
            alarmsCache.set(normalizeTime(alarm_object.time), alarm_object);
            addToAlarmArray(alarm_object);
        }
    }
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        const id = target.dataset.id;
        localStorage.removeItem(id);
        alarmsCache.delete(normalizeTime(id));
        console.log("Alarm Has Been Successfully Deleted");

        // Performance: Remove from DOM directly instead of full re-render
        target.closest('li').remove();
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
    if (!alarmsCache.has(normalizedTime)) {
        localStorage.setItem(task.time, JSON.stringify(task));
        alarmsCache.set(normalizedTime, task);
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
add_BTN.addEventListener('click', addBtnFunction); //add alarm using plus icon
input.addEventListener("keyup", handleInputKeypress);//add alarm  using enter key
document.addEventListener('click', handleClickListener);

//****************** Alarm off btn ********************************
notify.addEventListener('click', () => {
    notify.classList.toggle('off');
    notify.innerHTML = '';
    audio.pause();
})

// initialising previous saved alarm time*****************************
function initialising() {
    let n = localStorage.length;
    for (let i = n - 1; i >= 0; i--) {
        var pass = localStorage.getItem(localStorage.key(i));
        if (pass !== 'W' && pass !== 'F') {
            const alarm_object = JSON.parse(pass);
            alarmsCache.set(normalizeTime(alarm_object.time), alarm_object);
            addToAlarmArray(alarm_object);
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
