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

//************** SYNC LOCAL STORAGE WITH CACHE *********************

// ⚡ Bolt: Cache alarms in memory to avoid redundant localStorage.getItem and JSON.parse in setTime loop.
// Pre-parsing time strings into numbers further improves comparison performance.
let alarmsCache = [];

function refreshAlarmsCache() {
    alarmsCache = [];
    for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);
        let pass = localStorage.getItem(key);
        if (pass !== 'W' && pass !== 'F') {
            try {
                let alarm_object = JSON.parse(pass);
                let formatTime = alarm_object.time.split(":").map(Number);
                alarmsCache.push({
                    key: key,
                    h: formatTime[0],
                    m: formatTime[1],
                    s: formatTime[2],
                    completed: alarm_object.completed
                });
            } catch (e) {
                console.error("Error parsing alarm from localStorage", e);
            }
        }
    }
}

//************** DISPLAY TIME and CHECK FOR ALARM TIME *********************

var setTime = () => {

    var d = new Date();
    // ⚡ Bolt: Explicitly declare time variables to avoid polluting global scope and for slight performance gain.
    let h = d.getHours();
    let m = d.getMinutes();
    let s = d.getSeconds();
    // ⚡ Bolt: Iterate over in-memory cache instead of localStorage to reduce O(n) overhead significantly.
    for (let i = 0; i < alarmsCache.length; i++) {
        let alarm = alarmsCache[i];
        if (alarm.h === h && alarm.m === m && alarm.s === s && !alarm.completed) {
            audio.play();
            notify.classList.toggle("off");
            notify.innerHTML = `Its <b>${h == 12 ? 12 : h % 12} : ${m} : ${s} ${h >= 12 ? "PM" : "AM"}</b> go back to work. <br><span>Hit me to turn off Alarm</span>`;
            toggleBell_localStorage(alarm.key);  //(line-n0-76)
        }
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
    // ⚡ Bolt: Use attribute selector instead of querying all icons and looping.
    // This reduces the complexity from O(n) to O(1) in terms of script execution for matching.
    const bell = document.querySelector(`.bi-bell-fill[data-id="${pass}"]`);
    const bell_Off = document.querySelector(`.bi-bell-slash-fill[data-id="${pass}"]`);

    if (bell) bell.classList.toggle("off");
    if (bell_Off) bell_Off.classList.toggle("off");
}

//*********************toggle bell inside local storage*******************
function toggleBell_localStorage(KEY) {

    let currentTask = JSON.parse(localStorage.getItem(KEY));  // custom function returns object (line No-  122)
    currentTask.completed = !currentTask.completed;

    localStorage.setItem(KEY, JSON.stringify(currentTask));//toggle hoke store ho jaega
    refreshAlarmsCache(); // ⚡ Bolt: Keep cache in sync.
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
    refreshAlarmsCache(); // ⚡ Bolt: Keep cache in sync.
}
//********************** handle delete and on/off *************
function handleClickListener(event) {
    const target = event.target;

    if (target.classList.contains('delete')) {
        localStorage.removeItem(target.dataset.id);
        console.log("Alarm Has Been Successfully Deleted");
        renderList();                                         //(line-no-86)
        refreshAlarmsCache(); // ⚡ Bolt: Keep cache in sync.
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
        refreshAlarmsCache(); // ⚡ Bolt: Keep cache in sync.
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
    for (let i = n - 1; i >= 0; i--) {
        var pass = localStorage.getItem(localStorage.key(i));
        if (pass !== 'W' && pass !== 'F') {
            addToAlarmArray(JSON.parse(pass));
        } //(line-no-43)
    }
    refreshAlarmsCache(); // ⚡ Bolt: Initialise cache.
}

initialising();//(line-no-157)

// now timer***********************************************************
setInterval(() => {
    setTime();                                  //(line-no-16)
}, 1000);

//since setInterval start after 1s
setTime();                                      //(line-no-16)
