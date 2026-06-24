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

/**
 * ⚡ Bolt: Normalizes time string to HH:MM:SS format for consistent Map/localStorage keys.
 * Ensures that '1:5:9' becomes '01:05:09'.
 */
function normalizeTime(timeStr) {
    if (!timeStr) return "00:00:00";
    const parts = timeStr.split(':');
    while (parts.length < 3) parts.push("00");
    return parts.map(part => part.padStart(2, '0')).join(':');
}

/**
 * ⚡ Bolt: In-memory cache of alarms for O(1) lookup during setTime.
 */
const alarmsCache = new Map();

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    const d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();

    /**
     * ⚡ Bolt: Optimized alarm matching using O(1) Map lookup instead of O(N) localStorage loop.
     * Reduces time complexity from O(N) to O(1) per tick.
     */
    const currentTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
    /**
     * ⚡ Bolt: Optimized DOM retrieval using targeted attribute selectors.
     * Replaces O(N) iteration over all icons with O(1) targeted selection.
     */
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
    let currentTask = alarmsCache.get(normalizedKey);

    if (!currentTask) {
        const pass = localStorage.getItem(normalizedKey);
        if (pass) currentTask = JSON.parse(pass);
    }

    if (currentTask) {
        currentTask.completed = !currentTask.completed;
        localStorage.setItem(normalizedKey, JSON.stringify(currentTask));
        alarmsCache.set(normalizedKey, currentTask);
        toggleBell_icon(normalizedKey);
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
        /**
         * ⚡ Bolt: Optimized deletion by removing the DOM element directly
         * and updating the cache, instead of re-rendering the entire list.
         */
        const id = target.dataset.id;
        const normalizedId = normalizeTime(id);
        localStorage.removeItem(normalizedId);
        alarmsCache.delete(normalizedId);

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
    const normalizedTime = normalizeTime(task.time);
    task.time = normalizedTime; // Ensure task object uses normalized time

    if (!alarmsCache.has(normalizedTime)) {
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

//****************** Alarm off btn ********************************
notify.addEventListener('click', () => {
    notify.classList.toggle('off');
    notify.innerHTML = '';
    audio.pause();
})

// initialising previous saved alarm time*****************************
function initialising() {
    let n = localStorage.length;
    // Collect keys first to avoid issues if we decide to normalize storage keys in-place later
    const keys = [];
    for (let i = 0; i < n; i++) {
        keys.push(localStorage.key(i));
    }

    for (let key of keys) {
        var pass = localStorage.getItem(key);
        // localStorage is storing data for IMDb also;
        if (key !== 'W' && key !== 'F' && pass && pass.includes('{')) {
            try {
                const task = JSON.parse(pass);
                const normalizedTime = normalizeTime(task.time || key);
                task.time = normalizedTime;

                // Update cache
                alarmsCache.set(normalizedTime, task);
                addToAlarmArray(task);

                // Optional: Migration of old keys to normalized format
                if (key !== normalizedTime) {
                    localStorage.removeItem(key);
                    localStorage.setItem(normalizedTime, JSON.stringify(task));
                }
            } catch (e) {
                console.error("Error parsing alarm:", e);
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
