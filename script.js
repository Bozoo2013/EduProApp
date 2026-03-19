// ===================== MULTI-USER SYSTEM =====================
let currentUser = localStorage.getItem("currentUser") || "";

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
}

function showLoginPage() {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById("login").classList.add("active");
    loadProfiles();
}

document.getElementById("login-btn").addEventListener("click", () => {
    let username = document.getElementById("username-input").value.trim();
    if (username !== "") loginUser(username);
});

function loadProfiles() {
    let users = JSON.parse(localStorage.getItem("users") || "{}");
    let list = document.getElementById("profile-list");
    list.innerHTML = "";
    for (let u in users) {
        let btn = document.createElement("button");
        btn.className = "profile-btn";
        btn.innerText = u;
        btn.onclick = () => loginUser(u);
        list.appendChild(btn);
    }
}

function loginUser(username) {
    let users = JSON.parse(localStorage.getItem("users") || "{}");
    if (!users[username]) users[username] = { xp: 0, level: 1, streak: 0, lastDay: "", completed: {} };
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", username);
    currentUser = username;
    loadUserData();
    showPage("home");
}

function loadUserData() {
    if (!currentUser) return;
    let users = JSON.parse(localStorage.getItem("users") || "{}");
    let data = users[currentUser];
    localStorage.setItem("xp", data.xp);
    localStorage.setItem("level", data.level);
    localStorage.setItem("streak", data.streak);
    localStorage.setItem("lastDay", data.lastDay);
    localStorage.setItem("completed", JSON.stringify(data.completed));
}

function saveUserData() {
    if (!currentUser) return;
    let users = JSON.parse(localStorage.getItem("users") || "{}");
    users[currentUser] = {
        xp: parseInt(localStorage.getItem("xp") || 0),
        level: parseInt(localStorage.getItem("level") || 1),
        streak: parseInt(localStorage.getItem("streak") || 0),
        lastDay: localStorage.getItem("lastDay") || "",
        completed: JSON.parse(localStorage.getItem("completed") || "{}")
    };
    localStorage.setItem("users", JSON.stringify(users));
}

// ===================== LESSONS DATA =====================
let lessons = {};
for (let t = 1; t <= 2; t++) {
    let topic = "topic" + t;
    lessons[topic] = [];
    for (let i = 1; i <= 50; i++) {
        lessons[topic].push(`
            <h3>Lesson ${i} - Topic ${t}</h3>
            <p>This is the content of Lesson ${i} in Topic ${t}. Add detailed educational material here.</p>
            <img src="https://picsum.photos/seed/${t}-${i}/300/150" alt="Lesson Image" style="max-width:100%; border-radius:8px;">
        `);
    }
}

function renderLessonList() {
    const container = document.getElementById("lesson-list");
    container.innerHTML = "";
    for (let topic in lessons) {
        let topicDiv = document.createElement("div");
        topicDiv.innerHTML = `<h3>${topic.toUpperCase()}</h3>`;
        lessons[topic].forEach((lesson, index) => {
            let btn = document.createElement("button");
            btn.innerText = `Lesson ${index + 1}`;
            btn.onclick = () => openLesson(topic, index);
            btn.style.margin = "3px";
            btn.style.padding = "5px 8px";
            btn.style.borderRadius = "5px";
            topicDiv.appendChild(btn);
        });
        container.appendChild(topicDiv);
    }
}

function openLesson(topic, index) {
    document.getElementById("lesson-content").innerHTML = lessons[topic][index];
    let completed = JSON.parse(localStorage.getItem("completed") || "{}");
    if (!completed[topic + "_" + index]) {
        completed[topic + "_" + index] = true;
        awardXP(5);
    }
    localStorage.setItem("completed", JSON.stringify(completed));
    saveUserData();
}

renderLessonList();

// ===================== QUIZ DATA =====================
let questions = [];
for (let t = 1; t <= 2; t++) {
    for (let i = 1; i <= 50; i++) {
        for (let q = 1; q <= 5; q++) {
            questions.push({
                q: `Topic ${t} - Lesson ${i} - Question ${q}: What is ${q} + ${i}?`,
                a: [`${q + i - 1}`, `${q + i}`, `${q + i + 1}`, `${q + i + 2}`],
                correct: 1
            });
        }
    }
}

let current = 0;
let score = 0;

function loadQuestion() {
    if (current >= questions.length) {
        document.getElementById("question").innerText = "🎉 Quiz Finished!";
        document.getElementById("answers").innerHTML = "";
        document.getElementById("result").innerText = `Score: ${score} / ${questions.length}`;
        awardXP(score * 5);
        saveUserData();
        current = 0;
        score = 0;
        return;
    }

    let q = questions[current];
    document.getElementById("question").innerText = q.q;
    let ansDiv = document.getElementById("answers");
    ansDiv.innerHTML = "";

    q.a.forEach((ans, i) => {
        let btn = document.createElement("button");
        btn.innerText = ans;
        btn.style.margin = "3px";
        btn.style.padding = "5px 8px";
        btn.style.borderRadius = "5px";
        btn.onclick = () => {
            if (i === q.correct) score++;
            current++;
            loadQuestion();
        };
        ansDiv.appendChild(btn);
    });
}

document.querySelectorAll("nav button").forEach(btn => {
    if (btn.innerText === "Quiz") {
        btn.addEventListener("click", () => {
            current = 0; score = 0; loadQuestion();
        });
    }
});

// ===================== XP, LEVEL, STREAK =====================
function awardXP(points = 10) {
    let xp = parseInt(localStorage.getItem("xp") || 0);
    xp += points;
    let level = parseInt(localStorage.getItem("level") || 1);
    if (xp >= 100) { xp -= 100; level++; showLevelUp(level); localStorage.setItem("level", level); }
    localStorage.setItem("xp", xp);
    updateXPDisplay();
    saveUserData();
}

function updateXPDisplay() {
    let xp = parseInt(localStorage.getItem("xp") || 0);
    document.getElementById("xp-bar").style.width = xp + "%";
    document.getElementById("xp-text").innerText = "XP: " + xp + " / 100";
}

// ===================== LEVEL-UP + CONFETTI =====================
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");
let confettiParticles = [];

function resizeCanvas() { confettiCanvas.width = window.innerWidth; confettiCanvas.height = window.innerHeight; }
window.addEventListener("resize", resizeCanvas); resizeCanvas();

function createConfetti() {
    const colors = ["#ff0a54", "#ff477e", "#ff7096", "#ff85a1", "#fbb1b1", "#f9bec7"];
    confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: Math.random() * confettiCanvas.height - confettiCanvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * 10 + 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 10,
        tiltAngleIncrement: Math.random() * 0.07 + 0.05
    });
}

function drawConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles.forEach(p => {
        ctx.beginPath();
        ctx.lineWidth = p.r / 2;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();
    });
    updateConfetti();
}

function updateConfetti() {
    for (let i = 0; i < confettiParticles.length; i++) {
        let p = confettiParticles[i];
        p.y += Math.cos(0.01 + p.d) + 3 + p.r / 2;
        p.x += Math.sin(0.01);
        p.tilt += p.tiltAngleIncrement;
        if (p.y > confettiCanvas.height) { confettiParticles.splice(i, 1); i--; }
    }
}

let confettiInterval;

function startConfetti() {
    for (let i = 0; i < 150; i++) createConfetti();
    confettiInterval = setInterval(drawConfetti, 20);
    setTimeout(() => clearInterval(confettiInterval), 3000);
}

function showLevelUp(level) {
    let popup = document.createElement("div");
    popup.id = "level-up-popup";
    popup.innerText = "🎉 Level Up! You reached Level " + level + "!";
    document.body.appendChild(popup);
    setTimeout(() => popup.classList.add("show"), 50);
    setTimeout(() => { popup.classList.remove("show"); setTimeout(() => popup.remove(), 500); }, 2500);
    startConfetti();
}

// ===================== STREAK =====================
function updateStreak() {
    let today = new Date().toLocaleDateString();
    let lastDay = localStorage.getItem("lastDay");
    let streak = parseInt(localStorage.getItem("streak") || 0);
    let rewardXP = 0;

    if (today !== lastDay) {
        let yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
        let yesterdayStr = yesterday.toLocaleDateString();
        if (lastDay === yesterdayStr) { streak++; } else { streak = 1; }
        if (streak % 5 === 0) rewardXP = 20;
        if (streak % 10 === 0) rewardXP = 50;
        if (streak % 30 === 0) rewardXP = 100;
        localStorage.setItem("streak", streak); localStorage.setItem("lastDay", today);
        if (rewardXP > 0) { awardXP(rewardXP); showStreakReward(streak, rewardXP); }
    }
    document.getElementById("streak-text").innerText = "🔥 Daily Streak: " + streak + " days";
}

function showStreakReward(streak, xp) {
    const rewardPopup = document.createElement("div");
    rewardPopup.id = "level-up-popup";
    rewardPopup.innerText = `💎 Streak Reward! ${streak} days → +${xp} XP!`;
    document.body.appendChild(rewardPopup);
    setTimeout(() => rewardPopup.classList.add("show"), 50);
    setTimeout(() => { rewardPopup.classList.remove("show"); setTimeout(() => rewardPopup.remove(), 500); }, 2500);
    startConfetti();
}

// ===================== DASHBOARD =====================
document.getElementById("theme-toggle").addEventListener("click", () => { document.body.classList.toggle("dark-mode"); });

const xpCanvas = document.getElementById("xp-chart"); const xpCtx = xpCanvas.getContext("2d");
const lessonCanvas = document.getElementById("lesson-chart"); const lessonCtx = lessonCanvas.getContext("2d");

function drawXPChart() {
    let xp = parseInt(localStorage.getItem("xp") || 0);
    let level = parseInt(localStorage.getItem("level") || 1);
    let start = -0.5 * Math.PI; let end = start + (xp / 100) * 2 * Math.PI;
    xpCtx.clearRect(0, 0, xpCanvas.width, xpCanvas.height);
    xpCtx.beginPath(); xpCtx.arc(75, 75, 70, 0, 2 * Math.PI); xpCtx.strokeStyle = "#e0e0e0"; xpCtx.lineWidth = 15; xpCtx.stroke();
    xpCtx.beginPath(); xpCtx.arc(75, 75, 70, start, end); xpCtx.strokeStyle = "#ffca28"; xpCtx.lineWidth = 15; xpCtx.stroke();
    xpCtx.font = "18px Arial"; xpCtx.fillStyle = "#1e88e5"; xpCtx.textAlign = "center"; xpCtx.textBaseline = "middle"; xpCtx.fillText("Level " + level, 75, 75);
}

function drawLessonChart() {
    let completed = Object.keys(JSON.parse(localStorage.getItem("completed") || "{}")).length;
    let total = 100; let percent = completed / total;
    lessonCtx.clearRect(0, 0, lessonCanvas.width, lessonCanvas.height);
    lessonCtx.fillStyle = "#e0e0e0"; lessonCtx.fillRect(20, 60, 160, 30);
    lessonCtx.fillStyle = "#43a047"; lessonCtx.fillRect(20, 60, 160 * percent, 30);
    lessonCtx.font = "16px Arial"; lessonCtx.fillStyle = "#1e88e5"; lessonCtx.fillText(`${completed} / ${total} lessons`, 100, 80);
}

function updateLeaderboard() {
    let leaderboard = [
        { name: "You", xp: parseInt(localStorage.getItem("xp") || 0) + parseInt(localStorage.getItem("level") || 1) * 100 },
        { name: "Alice", xp: 420 }, { name: "Bob", xp: 370 }, { name: "Charlie", xp: 310 }
    ];
    leaderboard.sort((a, b) => b.xp - a.xp);
    const list = document.getElementById("leaderboard-list"); list.innerHTML = "";
    leaderboard.forEach(u => { let li = document.createElement("li"); li.innerText = `${u.name} → ${u.xp} XP`; list.appendChild(li); });
}

function updateDashboard() {
    let streak = parseInt(localStorage.getItem("streak") || 0);
    document.getElementById("dashboard-streak").innerText = streak + " days";
    let streakRewardText = "";
    if (streak % 5 === 0 && streak > 0) streakRewardText = "💎 Bonus +20 XP!";
    if (streak % 10 === 0 && streak > 0) streakRewardText = "💎 Bonus +50 XP!";
    if (streak % 30 === 0 && streak > 0) streakRewardText = "💎 Bonus +100 XP!";
    document.getElementById("dashboard-streak-reward").innerText = streakRewardText;
    document.getElementById("dashboard-level-text").innerText = "Level: " + parseInt(localStorage.getItem("level") || 1);
    drawXPChart(); drawLessonChart();
    document.getElementById("dashboard-lessons").innerText = Object.keys(JSON.parse(localStorage.getItem("completed") || "{}")).length + " / 100";
    updateLeaderboard();
}

document.querySelectorAll("nav button").forEach(btn => { btn.addEventListener("click", () => { if (btn.innerText === "Dashboard") updateDashboard(); }) });

// ===================== INITIALIZE =====================
showLoginPage();
updateXPDisplay();
updateStreak();