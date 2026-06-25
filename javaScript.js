var hour = document.getElementById("hour");
var minute = document.getElementById("minute");
var second = document.getElementById("second");
var display = document.getElementById("display");

// Cache to store alarm objects for O(1) lookup during setTime
const alarmsCache = new Map();

/**
 * Normalizes a time string to HH:MM:SS format
 * @param {string} timeString - The time string to normalize (e.g. "8:5" -> "08:05:00")
 * @returns {string} - The normalized time string
 */
function normalizeTime(timeString) {
    if (!timeString) return '';
    const parts = timeString.split(':');
    // Ensure we have HH, MM, and SS
    while (parts.length < 3) parts.push('00');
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

    // Use current time as key for O(1) cache lookup instead of O(N) localStorage loop
    const currentTimeString = normalizeTime(`${h}:${m}:${s}`);
    const alarm_object = alarmsCache.get(currentTimeString);

    if (alarm_object && !alarm_object.completed) {
        audio.play();
        notify.classList.toggle("off");
        notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
        toggleBell_localStorage(alarm_object.time);
    }

    // here updating time in display
    const displayH = (h == 12 || h == 0) ? 12 : h % 12;
    display.innerHTML = ` ${displayH} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}`
    hour.style.transform = `rotate(${displayH * 30 + Math.floor(m / 16) * 6}deg)`;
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

    let currentTask = JSON.parse(localStorage.getItem(KEY));  // custom function returns object (line No-  122)
    currentTask.completed = !currentTask.completed;

    localStorage.setItem(KEY, JSON.stringify(currentTask));//toggle hoke store ho jaega

    // Sync with cache
    alarmsCache.set(normalizeTime(KEY), currentTask);

    toggleBell_icon(KEY);                                       //(line-no-62)
}

//********************* Render List **********************************
function renderList() {
    alarmlist.innerHTML = '';
    for (let i = 0; i < localStorage.length; i++) {
        var pass = localStorage.getItem(localStorage.key(i));
        if (pass !== 'W' && pass !== 'F') {  // localStorage is storing data for IMDb also;
            addToAlarmArray(JSON.parse(pass));  //(line-no-43)
        }
    }
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        // Use normalized key for consistent deletion
        const normalizedKey = normalizeTime(target.dataset.id);
        localStorage.removeItem(target.dataset.id);
        localStorage.removeItem(normalizedKey);

        // Sync with cache
        alarmsCache.delete(normalizedKey);

        console.log("Alarm Has Been Successfully Deleted");
        renderList();                                         //(line-no-86)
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

        // Sync with cache
        alarmsCache.set(normalizeTime(task.time), task);

        addToAlarmArray(task);                                      //(line-no-43)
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
    check_validity(task);               // (line-no-57)
    input.value = "00:00:00";
}

//************** add new alarm both the function *************
function addBtnFunction(event) {
    event.preventDefault();
    addAlarmHelperFunction();           //(line-no-124)
}
function handleInputKeypress(e) {
    if (e.key === "Enter")
        addAlarmHelperFunction();       //(line-no-124)
}

//**************EVeNT LISTENER***************************************
add_BTN.addEventListener('click', addBtnFunction); //add alarm using plus icon        (line-no-135)
input.addEventListener("keyup", handleInputKeypress);//add alarm  using enter key     (line-no-139)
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
    // We need to be careful with keys while migrating/cleaning
    const keys = [];
    for (let i = 0; i < n; i++) {
        keys.push(localStorage.key(i));
    }

    for (let key of keys) {
        var pass = localStorage.getItem(key);
        if (pass !== 'W' && pass !== 'F') {
            const task = JSON.parse(pass);
            const normalizedTime = normalizeTime(key);

            // If the key was not normalized, update it in localStorage
            if (key !== normalizedTime) {
                localStorage.removeItem(key);
                task.time = normalizedTime;
                localStorage.setItem(normalizedTime, JSON.stringify(task));
            }

            // Sync with cache
            alarmsCache.set(normalizedTime, task);

            addToAlarmArray(task);
        } //(line-no-43)
    }
}

initialising();//(line-no-157)

// now timer***********************************************************
setInterval(() => {
    setTime();                                  //(line-no-16)
}, 1000);

//since setInterval start after 1s
setTime();                                      //(line-no-16)
