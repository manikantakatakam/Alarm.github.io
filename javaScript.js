// In-memory cache for O(1) alarm lookups during high-frequency time checks
const alarmsCache = new Map();

/**
 * Normalizes time components or strings into 'HH:MM:SS' format.
 * Ensures consistent keys for alarmsCache and localStorage.
 */
function normalizeTime(h, m, s) {
    let timeStr = "";
    if (typeof h === 'string') {
        // Strip AM/PM and split
        timeStr = h.replace(/(AM|PM)/gi, '').trim();
        const parts = timeStr.split(':');
        return parts.map(p => p.padStart(2, '0')).join(':');
    }
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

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

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    const d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();

    // O(1) lookup using alarmsCache
    const timeKey = normalizeTime(h, m, s);
    const alarm_object = alarmsCache.get(timeKey);

    if (alarm_object && !alarm_object.completed) {
        audio.play();
        notify.classList.toggle("off");
        notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
        toggleBell_localStorage(timeKey); //(line-n0-76)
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
    const normalizedId = normalizeTime(task.time);
    var temp = task.time.split(":"); //convert time to an array

    list.innerHTML = `
    <label for="">${(temp[0] == 12 || temp[0] == 0) ? 12 : temp[0] % 12} : ${temp[1]} : ${temp[2]} ${temp[0] >= 12 ? "PM" : "AM"}</label>
    <i class="bi bi-bell-fill toggle" data-id="${normalizedId}"></i>
    <i class="bi bi-bell-slash-fill toggle off" data-id="${normalizedId}"></i>
    <i class="bi bi-trash delete" data-id="${normalizedId}"></i>
    `    ;
    alarmlist.append(list);

    if (task.completed) {  // since this function is also called from renderList function ,(it can be a completed alarm)
        toggleBell_icon(normalizedId); // (line no- 62)
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {
    // Targeted DOM optimization: Use attribute selectors instead of global loops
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
    alarmsCache.set(KEY, currentTask); // Keep cache in sync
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
        const id = normalizeTime(target.dataset.id);
        localStorage.removeItem(id);
        alarmsCache.delete(id); // Keep cache in sync

        // Performance: Remove the DOM element directly instead of full renderList()
        const listItem = target.closest('li');
        if (listItem) {
            listItem.remove();
        }

        console.log("Alarm Has Been Successfully Deleted");
        return;

    } else if (target.classList.contains('toggle')) {
        const id = normalizeTime(target.dataset.id);
        toggleBell_localStorage(id);
        console.log("Alarm Has Been Toggled Successfully");
        return;
    }
}

//**************** Check is alarm already exist ??? *********************
function check_validity(task) {
    const normalizedTime = normalizeTime(task.time);
    if (localStorage.getItem(normalizedTime) == null) {
        task.time = normalizedTime; // Ensure object has normalized time
        localStorage.setItem(normalizedTime, JSON.stringify(task));
        alarmsCache.set(normalizedTime, task); // Keep cache in sync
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
    // Collect keys to avoid index shifting during potential migration
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
    }

    for (const key of keys) {
        var pass = localStorage.getItem(key);
        if (pass && pass !== 'W' && pass !== 'F') {
            try {
                const alarm = JSON.parse(pass);
                const normalizedKey = normalizeTime(alarm.time);

                // Safe Migration: Update localStorage if key is not normalized
                if (key !== normalizedKey) {
                    localStorage.removeItem(key);
                    alarm.time = normalizedKey; // update time property too
                    localStorage.setItem(normalizedKey, JSON.stringify(alarm));
                }

                alarmsCache.set(normalizedKey, alarm);
                addToAlarmArray(alarm);
            } catch (e) {
                console.error("Failed to parse alarm:", key, e);
            }
        }
    }
}

initialising();//(line-no-157)

// now timer***********************************************************
setInterval(() => {
    setTime();                                  //(line-no-16)
}, 1000);

//since setInterval start after 1s
setTime();                                      //(line-no-16)
