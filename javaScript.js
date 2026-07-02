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
 * Normalizes time string to 'HH:mm:ss' format with zero padding.
 * @param {string} time - Time string (e.g., '8:5:0', '20:30')
 * @returns {string} - Normalized 'HH:mm:ss' string
 */
function normalizeTime(time) {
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

    // O(1) cache lookup instead of O(N) localStorage iteration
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

    if (task.completed) {
        toggleBell_icon(task.time);
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {
    // Optimized O(1) DOM retrieval using attribute selector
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
    let currentTask = JSON.parse(localStorage.getItem(normalizedKey));
    currentTask.completed = !currentTask.completed;

    localStorage.setItem(normalizedKey, JSON.stringify(currentTask));
    alarmsCache.set(normalizedKey, currentTask); // Keep cache in sync
    toggleBell_icon(normalizedKey);
}

//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        const id = normalizeTime(target.dataset.id);
        localStorage.removeItem(id);
        alarmsCache.delete(id); // Keep cache in sync
        console.log("Alarm Has Been Successfully Deleted");
        target.closest('li').remove(); // O(1) DOM deletion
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
        task.time = normalizedTime; // Ensure task uses normalized time
        localStorage.setItem(normalizedTime, JSON.stringify(task));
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
    // Collect keys first to avoid mutation issues during iteration
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
    }

    keys.forEach(key => {
        let pass = localStorage.getItem(key);
        if (pass && pass !== 'W' && pass !== 'F') {
            try {
                let alarm = JSON.parse(pass);
                const normalizedKey = normalizeTime(key);

                // Migrate legacy non-normalized keys if necessary
                if (key !== normalizedKey) {
                    localStorage.removeItem(key);
                    alarm.time = normalizedKey;
                    localStorage.setItem(normalizedKey, JSON.stringify(alarm));
                }

                alarmsCache.set(normalizedKey, alarm);
                addToAlarmArray(alarm);
            } catch (e) {
                console.error("Error parsing alarm data for key:", key);
            }
        }
    });
}

initialising();

// now timer***********************************************************
setInterval(() => {
    setTime();
}, 1000);

//since setInterval start after 1s
setTime();
