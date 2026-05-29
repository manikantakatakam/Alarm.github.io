var hour = document.getElementById("hour");
var minute = document.getElementById("minute");
var second = document.getElementById("second");
var display = document.getElementById("display");

// In-memory cache for O(1) alarm lookups during the 1s interval
const alarmsCache = new Map();

// Helper to ensure consistent HH:MM:SS format for storage keys and cache
const normalizeTime = (timeStr) => {
    const [h, m, s] = timeStr.split(':').map(n => n.padStart(2, '0'));
    return `${h}:${m}:${s}`;
};

const audio = new Audio("media/audio.mp3");
audio.loop = true;

const add_BTN = document.getElementById("add_alarm");
const alarmlist = document.querySelector(".list");
const input = document.getElementById("timeInput");
const notify = document.querySelector(".alarm_on_off")

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {
    var d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();

    // O(1) cache lookup instead of O(N) localStorage iteration
    const currentTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const alarm_object = alarmsCache.get(currentTime);

    if (alarm_object) {
        audio.play();
        // Use remove('off') to ensure visibility regardless of previous state
        notify.classList.remove("off");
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

    if (task.completed) {
        toggleBell_icon(task.time);
    }
}

//**************** Toggle bell Icon ************************************
function toggleBell_icon(pass) {
    // O(1) DOM retrieval via attribute selectors instead of full-list iteration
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

    // Synchronize cache: only non-completed alarms are checked by setTime
    if (currentTask.completed) {
        alarmsCache.delete(normalizedKey);
    } else {
        alarmsCache.set(normalizedKey, currentTask);
    }

    toggleBell_icon(normalizedKey);
}

//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        const id = normalizeTime(target.dataset.id);
        localStorage.removeItem(id);
        alarmsCache.delete(id);
        console.log("Alarm Has Been Successfully Deleted");
        // O(1) DOM removal: directly remove the targeted element instead of re-rendering the whole list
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
    const id = normalizeTime(task.time);
    if (localStorage.getItem(id) == null) {
        task.time = id; // Ensure task uses normalized time
        localStorage.setItem(id, JSON.stringify(task));
        alarmsCache.set(id, task);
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
    // Migration: ensure all existing keys are normalized and cache is populated
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
    }

    keys.forEach(key => {
        const pass = localStorage.getItem(key);
        if (key !== 'W' && key !== 'F' && pass !== 'W' && pass !== 'F') {
            try {
                const task = JSON.parse(pass);
                const normalizedKey = normalizeTime(key);

                // If key wasn't normalized, migrate it
                if (key !== normalizedKey) {
                    localStorage.removeItem(key);
                    task.time = normalizedKey;
                    localStorage.setItem(normalizedKey, JSON.stringify(task));
                }

                addToAlarmArray(task);
                if (!task.completed) {
                    alarmsCache.set(normalizedKey, task);
                }
            } catch (e) {
                console.error("Error parsing alarm:", e);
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
