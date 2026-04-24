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

// In-memory cache to avoid frequent localStorage reads and JSON.parse calls in the main loop
let alarmsCache = {};

/**
 * Populates the alarmsCache from localStorage.
 * Filters out unrelated keys and pre-processes time for O(1) lookup.
 */
function refreshAlarmsCache() {
    alarmsCache = {};
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const pass = localStorage.getItem(key);
        // localStorage is storing data for IMDb also (keys 'W' or 'F')
        if (pass !== 'W' && pass !== 'F') {
            try {
                const alarm_object = JSON.parse(pass);
                const [h_str, m_str, s_str] = alarm_object.time.split(":");
                alarmsCache[alarm_object.time] = {
                    h: parseInt(h_str, 10),
                    m: parseInt(m_str, 10),
                    s: parseInt(s_str, 10),
                    completed: alarm_object.completed,
                    original: alarm_object
                };
            } catch (e) {
                console.error("Error parsing alarm from localStorage", e);
            }
        }
    }
}

// Listen for storage changes in other tabs to keep cache in sync
window.addEventListener('storage', refreshAlarmsCache);

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    var d = new Date();
    // Use local variables to avoid global scope pollution
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();

    // Format current time to match cache keys (HH:MM:SS)
    const currentTimeKey = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const alarm_entry = alarmsCache[currentTimeKey];

    // O(1) lookup instead of O(N) loop over localStorage
    if (alarm_entry && !alarm_entry.completed) {
        audio.play();
        notify.classList.toggle("off");
        notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
        toggleBell_localStorage(currentTimeKey); //(line-no-95)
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
        toggleBell_icon(task.time); // (line no- 94)
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {
    // Optimization: Use targeted attribute selectors instead of looping through all bell icons
    const bell = document.querySelector(`.bi-bell-fill[data-id="${pass}"]`);
    const bell_Off = document.querySelector(`.bi-bell-slash-fill[data-id="${pass}"]`);

    if (bell && bell_Off) {
        bell.classList.toggle("off");
        bell_Off.classList.toggle("off");
    }
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {
    // Optimization: Use the cache if available, otherwise fetch from localStorage
    let currentTask;
    if (alarmsCache[KEY]) {
        currentTask = alarmsCache[KEY].original;
    } else {
        const item = localStorage.getItem(KEY);
        if (!item) return;
        currentTask = JSON.parse(item);
    }

    currentTask.completed = !currentTask.completed;

    localStorage.setItem(KEY, JSON.stringify(currentTask));//toggle hoke store ho jaega

    // Synchronize cache
    if (alarmsCache[KEY]) {
        alarmsCache[KEY].completed = currentTask.completed;
    } else {
        refreshAlarmsCache();
    }

    toggleBell_icon(KEY);                                       //(line-no-105)
}

//********************* Render List **********************************
function renderList() {
    alarmlist.innerHTML = '';
    // Optimization: Use cache to render list instead of repeated localStorage access
    refreshAlarmsCache();
    Object.values(alarmsCache).forEach(alarm_entry => {
        addToAlarmArray(alarm_entry.original); //(line-no-75)
    });
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        const id = target.dataset.id;
        localStorage.removeItem(id);
        // Optimization: Update the in-memory cache and remove the DOM element directly
        delete alarmsCache[id];
        target.closest('li').remove();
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
    // Optimization: Check cache instead of localStorage
    if (!alarmsCache[task.time]) {
        localStorage.setItem(task.time, JSON.stringify(task));
        // Synchronize cache
        const [h_str, m_str, s_str] = task.time.split(":");
        alarmsCache[task.time] = {
            h: parseInt(h_str, 10),
            m: parseInt(m_str, 10),
            s: parseInt(s_str, 10),
            completed: task.completed,
            original: task
        };
        addToAlarmArray(task);                                      //(line-no-75)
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
    check_validity(task);               // (line-no-158)
    input.value = "00:00:00";
}

//************** add new alarm both the function *************
function addBtnFunction(event) {
    event.preventDefault();
    addAlarmHelperFunction();           //(line-no-180)
}
function handleInputKeypress(e) {
    if (e.key === "Enter")
        addAlarmHelperFunction();       //(line-no-180)
}

//**************EVeNT LISTENER***************************************
add_BTN.addEventListener('click', addBtnFunction); //add alarm using plus icon        (line-no-191)
input.addEventListener("keyup", handleInputKeypress);//add alarm  using enter key     (line-no-195)
document.addEventListener('click', handleClickListener);

//****************** Alarm off btn ********************************
notify.addEventListener('click', () => {
    notify.classList.toggle('off');
    notify.innerHTML = '';
    audio.pause();
})

// initialising previous saved alarm time*****************************
function initialising() {
    refreshAlarmsCache(); // Populate cache on startup
    // Optimization: Use cache to initialize UI
    Object.values(alarmsCache).forEach(alarm_entry => {
        addToAlarmArray(alarm_entry.original); //(line-no-75)
    });
}

initialising();//(line-no-203)

// now timer***********************************************************
setInterval(() => {
    setTime();                                  //(line-no-67)
}, 1000);

//since setInterval start after 1s
setTime();                                      //(line-no-67)
