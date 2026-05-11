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

// ⚡ Bolt: Cache for O(1) alarm lookups to prevent O(N) iteration in high-frequency timer.
const alarmsCache = new Map();

/**
 * ⚡ Bolt: Normalizes time components or strings to HH:MM:SS format.
 * This ensures consistency between Map keys, localStorage keys, and DOM data-ids.
 */
function normalizeTime(h, m, s) {
    if (typeof h === 'string' && h.includes(':')) {
        const parts = h.split(':');
        // Handle HH:MM:SS format (ignoring AM/PM for storage keys)
        return parts.slice(0, 3).map(p => p.trim().padStart(2, '0')).join(':');
    }
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    var d = new Date();
    let h = d.getHours();
    let m = d.getMinutes();
    let s = d.getSeconds();

    // ⚡ Bolt: Using O(1) cache lookup instead of O(N) localStorage loop.
    const currentTime = normalizeTime(h, m, s);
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
    // ⚡ Bolt: Ensure time is normalized before display and attribute assignment.
    const normalizedTimeStr = normalizeTime(task.time);
    var temp = normalizedTimeStr.split(":"); //convert time to an array

    list.innerHTML = `
    <label for="">${(temp[0] == 12 || temp[0] == 0) ? 12 : temp[0] % 12} : ${temp[1]} : ${temp[2]} ${temp[0] >= 12 ? "PM" : "AM"}</label>
    <i class="bi bi-bell-fill toggle" data-id="${normalizedTimeStr}"></i>
    <i class="bi bi-bell-slash-fill toggle off" data-id="${normalizedTimeStr}"></i>
    <i class="bi bi-trash delete" data-id="${normalizedTimeStr}"></i>
    `    ;
    alarmlist.append(list);

    if (task.completed) {  // since this function is also called from renderList function ,(it can be a completed alarm)
        toggleBell_icon(task.time); // (line no- 62)
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {
    // ⚡ Bolt: Ensure consistent ID lookup using normalized time.
    const normalizedID = normalizeTime(pass);
    // ⚡ Bolt: Using targeted attribute selectors instead of global loops over all icons.
    const bell = document.querySelector(`.bi-bell-fill[data-id="${normalizedID}"]`);
    const bell_Off = document.querySelector(`.bi-bell-slash-fill[data-id="${normalizedID}"]`);

    if (bell && bell_Off) {
        bell.classList.toggle("off");
        bell_Off.classList.toggle("off");
    }
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {
    // ⚡ Bolt: Ensure key is normalized for all storage and cache operations.
    const normalizedKey = normalizeTime(KEY);
    const item = localStorage.getItem(normalizedKey);

    if (!item) return;

    let currentTask = JSON.parse(item);  // custom function returns object (line No-  122)
    currentTask.completed = !currentTask.completed;

    localStorage.setItem(normalizedKey, JSON.stringify(currentTask));//toggle hoke store ho jaega
    // ⚡ Bolt: Keep cache in sync.
    alarmsCache.set(normalizedKey, currentTask);
    toggleBell_icon(normalizedKey);                                       //(line-no-62)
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
        localStorage.removeItem(target.dataset.id);
        // ⚡ Bolt: Keep cache in sync.
        alarmsCache.delete(normalizeTime(target.dataset.id));
        console.log("Alarm Has Been Successfully Deleted");
        // ⚡ Bolt: Targeted DOM removal instead of full re-render.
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
    // ⚡ Bolt: Normalize task time before saving or checking.
    task.time = normalizeTime(task.time);

    if (localStorage.getItem(task.time) == null) {
        localStorage.setItem(task.time, JSON.stringify(task));
        // ⚡ Bolt: Keep cache in sync.
        alarmsCache.set(task.time, task);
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
    // ⚡ Bolt: Collect keys first to safely migrate storage keys to normalized format.
    const keys = [];
    for (let i = 0; i < n; i++) {
        keys.push(localStorage.key(i));
    }

    for (const key of keys) {
        var pass = localStorage.getItem(key);
        if (pass !== 'W' && pass !== 'F') {
            try {
                const alarm = JSON.parse(pass);
                const normalizedKey = normalizeTime(alarm.time);

                // ⚡ Bolt: Migrate legacy keys to normalized format for consistency.
                if (key !== normalizedKey) {
                    localStorage.removeItem(key);
                    alarm.time = normalizedKey;
                    localStorage.setItem(normalizedKey, JSON.stringify(alarm));
                }

                // ⚡ Bolt: Populate cache for O(1) lookups.
                alarmsCache.set(normalizedKey, alarm);
                addToAlarmArray(alarm);
            } catch (e) {
                console.error("Failed to parse alarm:", pass);
            }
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
