
// =====================================
// TimeMate - Personal Time Management
// =====================================

// 1. LocalStorage Helper

function loadData(key, fallback = []) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Today's date
const today = new Date().toLocaleDateString("en-CA");

// 2. Greeting and Date

const hour = new Date().getHours();

document.getElementById("greeting").textContent =
  hour < 12 ? "Good Morning! ☀️" :
  hour < 18 ? "Good Afternoon! 🌤️" :
  "Good Evening! 🌙";

document.getElementById("todayDate").textContent =
  new Date().toDateString();


// 3. To-Do List

let tasks = loadData("tm_tasks");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskTime = document.getElementById("taskTime");
const taskList = document.getElementById("taskList");

function renderTasks() {
  taskList.innerHTML = "";

  tasks.filter(t => t.date === today).forEach(task => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.className = "task-info";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveData("tm_tasks", tasks);
      renderTasks();
    });

    const name = document.createElement("span");
    name.textContent = task.name;
    name.className = task.completed ? "done" : "";

    const time = document.createElement("small");
    time.textContent = task.time || "";

    info.append(checkbox, name, time);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "small-btn";

    editBtn.onclick = () => {
      const updated = prompt("Edit your task:", task.name);

      if (updated && updated.trim()) {
        task.name = updated.trim();
        saveData("tm_tasks", tasks);
        renderTasks();
      }
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn small-btn";

    deleteBtn.onclick = () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveData("tm_tasks", tasks);
      renderTasks();
    };

    actions.append(editBtn, deleteBtn);
    li.append(info, actions);
    taskList.appendChild(li);
  });

  updateDashboard();
}

taskForm.addEventListener("submit", e => {
  e.preventDefault();

  const name = taskInput.value.trim();
  if (!name) return;

  tasks.push({
    id: Date.now(),
    name,
    time: taskTime.value,
    date: today,
    completed: false
  });

  saveData("tm_tasks", tasks);

  taskForm.reset();
  renderTasks();
});


// 4. Dashboard Statistics

function updateDashboard() {
  const todaysTasks = tasks.filter(t => t.date === today);

  const total = todaysTasks.length;
  const completed = todaysTasks.filter(t => t.completed).length;
  const pending = total - completed;

  const percent = total
    ? Math.round((completed / total) * 100)
    : 0;

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("pendingTasks").textContent = pending;
  document.getElementById("progress").textContent = percent + "%";
}


// 5. Daily Planner

let plans = loadData("tm_plans");

const planForm = document.getElementById("planForm");
const planList = document.getElementById("planList");

function renderPlans() {
  planList.innerHTML = "";

  plans
    .filter(p => p.date === today)
    .sort((a, b) => a.time.localeCompare(b.time))
    .forEach(plan => {
      const div = document.createElement("div");
      div.className = "plan-item";

      const text = document.createElement("span");
      text.textContent = `${plan.time} - ${plan.title}`;

      const btn = document.createElement("button");
      btn.textContent = "Delete";
      btn.className = "delete-btn small-btn";

      btn.onclick = () => {
        plans = plans.filter(p => p.id !== plan.id);
        saveData("tm_plans", plans);
        renderPlans();
      };

      div.append(text, btn);
      planList.appendChild(div);
    });
}

planForm.addEventListener("submit", e => {
  e.preventDefault();

  const title = document.getElementById("planTitle").value.trim();
  const time = document.getElementById("planTime").value;

  if (!title || !time) return;

  plans.push({
    id: Date.now(),
    title,
    time,
    date: today
  });

  saveData("tm_plans", plans);
  planForm.reset();
  renderPlans();
});


// 6. Weekly Planner

let weeklyGoals = loadData("tm_weekly");

const weeklyForm = document.getElementById("weeklyForm");
const weeklyList = document.getElementById("weeklyList");

document.getElementById("weekDate").value = today;

function renderWeekly() {
  weeklyList.innerHTML = "";

  weeklyGoals.forEach(goal => {
    const div = document.createElement("div");
    div.className = "weekly-item";

    const text = document.createElement("span");
    text.textContent = `${goal.day}: ${goal.task}`;

    const btn = document.createElement("button");
    btn.textContent = "Delete";
    btn.className = "delete-btn small-btn";

    btn.onclick = () => {
      weeklyGoals = weeklyGoals.filter(g => g.id !== goal.id);
      saveData("tm_weekly", weeklyGoals);
      renderWeekly();
    };

    div.append(text, btn);
    weeklyList.appendChild(div);
  });
}

weeklyForm.addEventListener("submit", e => {
  e.preventDefault();

  const day = document.getElementById("weekDay").value;
  const task = document.getElementById("weekTask").value.trim();

  if (!task) return;

  weeklyGoals.push({
    id: Date.now(),
    day,
    task
  });

  saveData("tm_weekly", weeklyGoals);
  weeklyForm.reset();
  renderWeekly();
});


// 7. Study Timer

let seconds = 25 * 60;
let timerInterval = null;

const timerDisplay = document.getElementById("timer");

function displayTimer() {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;

  timerDisplay.textContent =
    String(min).padStart(2, "0") + ":" +
    String(sec).padStart(2, "0");
}

document.getElementById("startTimer").onclick = () => {
  if (timerInterval !== null) return;

  timerInterval = setInterval(() => {
    if (seconds > 0) {
      seconds--;
      displayTimer();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;

      alert("Study session completed! 🎉");
    }
  }, 1000);
};

document.getElementById("pauseTimer").onclick = () => {
  clearInterval(timerInterval);
  timerInterval = null;
};

document.getElementById("resetTimer").onclick = () => {
  clearInterval(timerInterval);
  timerInterval = null;
  seconds = 25 * 60;
  displayTimer();
};


// 8. Reminders

let reminders = loadData("tm_reminders");

const reminderForm = document.getElementById("reminderForm");
const reminderList = document.getElementById("reminderList");

function renderReminders() {
  reminderList.innerHTML = "";

  reminders.forEach(reminder => {
    const div = document.createElement("div");
    div.className = "reminder-item";

    const text = document.createElement("span");
    text.textContent =
      `${reminder.message} - ${new Date(reminder.time).toLocaleString()}`;

    const btn = document.createElement("button");
    btn.textContent = "Delete";
    btn.className = "delete-btn small-btn";

    btn.onclick = () => {
      reminders = reminders.filter(r => r.id !== reminder.id);
      saveData("tm_reminders", reminders);
      renderReminders();
    };

    div.append(text, btn);
    reminderList.appendChild(div);
  });
}

reminderForm.addEventListener("submit", async e => {
  e.preventDefault();

  const message =
    document.getElementById("reminderText").value.trim();

  const time =
    document.getElementById("reminderTime").value;

  if (!message || !time) return;

  const reminderDate = new Date(time);

  if (reminderDate.getTime() <= Date.now()) {
    alert("Please select a future reminder time.");
    return;
  }

  if ("Notification" in window &&
      Notification.permission === "default") {
    await Notification.requestPermission();
  }

  reminders.push({
    id: Date.now(),
    message,
    time: reminderDate.getTime(),
    notified: false
  });

  saveData("tm_reminders", reminders);
  reminderForm.reset();
  renderReminders();
});

function checkReminders() {
  reminders.forEach(reminder => {
    if (!reminder.notified && Date.now() >= reminder.time) {

      if ("Notification" in window &&
          Notification.permission === "granted") {
        new Notification("TimeMate Reminder", {
          body: reminder.message
        });
      } else {
        alert("Reminder: " + reminder.message);
      }

      reminder.notified = true;
      saveData("tm_reminders", reminders);
    }
  });
}

setInterval(checkReminders, 1000);


// 9. Dark / Light Theme

const themeBtn = document.getElementById("themeBtn");

if (localStorage.getItem("tm_theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "☀️";
}

themeBtn.onclick = () => {
  document.body.classList.toggle("dark");

  const dark = document.body.classList.contains("dark");

  themeBtn.textContent = dark ? "☀️" : "🌙";

  localStorage.setItem("tm_theme", dark ? "dark" : "light");
};


// 10. Load All Saved Data

renderTasks();
renderPlans();
renderWeekly();
renderReminders();
displayTimer();
checkReminders();
