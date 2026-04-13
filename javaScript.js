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

let alarmsCache = [];

/**
 * Rebuilds the in-memory alarmsCache from localStorage.
 * This avoids frequent localStorage reads and JSON.parse calls in setTime.
 */
function refreshAlarmsCache() {
    alarmsCache = [];
    for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);
        let pass = localStorage.getItem(key);
        if (pass !== 'W' && pass !== 'F') { // localStorage is storing data for IMDb also;
            try {
                let alarm_object = JSON.parse(pass);
                // Pre-split and parse time for faster comparison in setTime
                alarm_object.timeArray = alarm_object.time.split(":").map(t => parseInt(t, 10));
                alarm_object.key = key;
                alarmsCache.push(alarm_object);
            } catch (e) {
                console.error("Error parsing alarm from localStorage", e);
            }
        }
    }
}

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    const d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();
    // Optimized: iterate over alarmsCache and use pre-split timeArray
    alarmsCache.forEach(alarm_object => {
        const formatTime = alarm_object.timeArray;
        if ((formatTime[0] == h && formatTime[1] == m && formatTime[2] == s) && !alarm_object.completed) {
            audio.play();
            notify.classList.toggle("off");
            notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
            toggleBell_localStorage(alarm_object.key);
        }
    });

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
    // Optimized: use attribute selectors instead of global loop
    const bell = document.querySelector(`.bi-bell-fill[data-id="${pass}"]`);
    const bell_Off = document.querySelector(`.bi-bell-slash-fill[data-id="${pass}"]`);

    if (bell && bell_Off) {
        bell.classList.toggle("off");
        bell_Off.classList.toggle("off");
    }
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {

    let currentTask = JSON.parse(localStorage.getItem(KEY));  // custom function returns object (line No-  122)
    currentTask.completed = !currentTask.completed;

    localStorage.setItem(KEY, JSON.stringify(currentTask));//toggle hoke store ho jaega

    // Optimized: update alarmsCache
    let cachedAlarm = alarmsCache.find(alarm => alarm.key === KEY);
    if (cachedAlarm) {
        cachedAlarm.completed = currentTask.completed;
    }

    toggleBell_icon(KEY);
}

//********************* Render List **********************************
function renderList() {
    alarmlist.innerHTML = '';
    // Optimized: iterate over alarmsCache instead of localStorage
    alarmsCache.forEach(alarm => {
        addToAlarmArray(alarm);
    });
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        localStorage.removeItem(target.dataset.id);

        // Optimized: update alarmsCache
        alarmsCache = alarmsCache.filter(alarm => alarm.key !== target.dataset.id);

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

    if (localStorage.getItem(task.time) == null) {
        localStorage.setItem(task.time, JSON.stringify(task));
        // Optimized: update alarmsCache
        let alarm_object = { ...task };
        alarm_object.timeArray = alarm_object.time.split(":").map(t => parseInt(t, 10));
        alarm_object.key = task.time;
        alarmsCache.push(alarm_object);

        addToAlarmArray(task);
        console.log("Alarm Has Been Added Successfully ");
    } else {
        console.log("Alarm Already Exist")
    }
}

//*****************add Alarm Helper Function******************************
function addAlarmHelperFunction() {

    const task = {
        time: input.value,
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

// Synchronize alarmsCache and UI when localStorage changes in another tab
window.addEventListener('storage', () => {
    refreshAlarmsCache();
    renderList();
});

//****************** Alarm off btn ********************************
notify.addEventListener('click', () => {
    notify.classList.toggle('off');
    notify.innerHTML = '';
    audio.pause();
})

// initialising previous saved alarm time*****************************
function initialising() {
    refreshAlarmsCache();
    // Optimized: iterate over alarmsCache
    alarmsCache.forEach(alarm => {
        addToAlarmArray(alarm);
    });
}

initialising();

// now timer***********************************************************
setInterval(() => {
    setTime();
}, 1000);

//since setInterval start after 1s
setTime();
