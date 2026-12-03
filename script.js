// ==========================================
// ARCTIC NIGHT - SURVIVAL GAME
// ==========================================

// CANVAS SETUP

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const temperatureBar = document.getElementById("temperatureBar");
const temperatureText = document.getElementById("temperatureText");
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const levelDisplay = document.getElementById("level");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// GAME VARIABLES

let gameRunning = false;
let gameOver = false;

let level = 1;
let score = 0;
let temperature = 100;
let timeLeft = 60;

let bestScore =
    Number(localStorage.getItem("arcticNightBestScore")) || 0;

let lastTime = 0;
let heatCooldown = 0;
let hazardCooldown = 0;

const keys = {};

const player = {
    x: 450,
    y: 250,
    size: 26,
    speed: 220
};

let campfires = [];
let snowflakes = [];
let obstacles = [];

// ==========================================
// PLAYER MOVEMENT INPUT
// ==========================================

document.addEventListener("keydown", (event) => {

    const key = event.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
        event.preventDefault();
    }

    if (!gameRunning) {
        return;
    }

    keys[key] = true;

});

document.addEventListener("keyup", (event) => {

    keys[event.key.toLowerCase()] = false;

});

// CLEAR KEYS WHEN PLAYER LEAVES THE TAB

document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

        for (let key in keys) {
            keys[key] = false;
        }

    }

});

// CLEAR KEYS WHEN WINDOW LOSES FOCUS

window.addEventListener("blur", () => {

    for (let key in keys) {
        keys[key] = false;
    }

});

// ==========================================
// RANDOM NUMBER
// ==========================================

function random(min, max) {

    return Math.random() * (max - min) + min;

}

// ==========================================
// CREATE SNOW
// ==========================================

function createSnow() {

    snowflakes = [];

    for (let i = 0; i < 110; i++) {

        snowflakes.push({

            x: random(0, WIDTH),
            y: random(0, HEIGHT),
            size: random(1, 3),
            speed: random(20, 70)

        });

    }

}

// ==========================================
// CREATE CAMPFIRES
// ==========================================

function createCampfires() {

    campfires = [];

    const positions = [

        [120, 120],
        [760, 120],
        [120, 390],
        [760, 390]

    ];

    positions.forEach((position, index) => {

        campfires.push({

            x: position[0],
            y: position[1],
            radius: 25,
            active: true,
            id: index

        });

    });

}

// ==========================================
// CREATE OBSTACLES
// ==========================================

function createObstacles() {

    obstacles = [

        {
            x: 300,
            y: 130,
            width: 65,
            height: 65
        },

        {
            x: 540,
            y: 320,
            width: 65,
            height: 65
        }

    ];

}

// ==========================================
// DRAW BACKGROUND
// ==========================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, HEIGHT
    );

    gradient.addColorStop(0, "#173c55");
    gradient.addColorStop(1, "#071a2b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Snow ground details

    for (let i = 0; i < 35; i++) {

        const x = (i * 137) % WIDTH;
        const y = (i * 83) % HEIGHT;

        ctx.fillStyle = "rgba(190,230,255,0.08)";

        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fill();

    }

    // Level 2 storm atmosphere

    if (level === 2) {

        ctx.fillStyle = "rgba(120,190,255,0.08)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

    }

}

// ==========================================
// DRAW SNOW
// ==========================================

function drawSnow(deltaTime) {

    snowflakes.forEach(snow => {

        snow.y += snow.speed *
            (level === 2 ? 1.8 : 1) * deltaTime;

        snow.x -= level === 2 ? 90 * deltaTime : 10 * deltaTime;

        if (snow.y > HEIGHT) {

            snow.y = 0;
            snow.x = random(0, WIDTH);

        }

        if (snow.x < 0) {
            snow.x = WIDTH;
        }

        ctx.fillStyle = "rgba(255,255,255,0.8)";

        ctx.beginPath();

        ctx.arc(
            snow.x,
            snow.y,
            snow.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

}

// ==========================================
// DRAW CAMPFIRES
// ==========================================

function drawCampfires() {

    campfires.forEach(fire => {

        if (!fire.active) return;

        // Fire glow

        const glow = ctx.createRadialGradient(
            fire.x,
            fire.y,
            5,
            fire.x,
            fire.y,
            65
        );

        glow.addColorStop(0, "rgba(255,130,20,0.6)");
        glow.addColorStop(1, "rgba(255,100,0,0)");

        ctx.fillStyle = glow;

        ctx.beginPath();

        ctx.arc(
            fire.x,
            fire.y,
            65,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Fire wood

        ctx.fillStyle = "#57321d";

        ctx.fillRect(
            fire.x - 15,
            fire.y + 10,
            30,
            6
        );

        // Animated flames

        const flicker = Math.random() * 8;

        ctx.fillStyle = "#ff8c00";

        ctx.beginPath();

        ctx.moveTo(fire.x - 15, fire.y + 10);
        ctx.lineTo(fire.x, fire.y - 25 - flicker);
        ctx.lineTo(fire.x + 15, fire.y + 10);

        ctx.fill();

        ctx.fillStyle = "#ffe66d";

        ctx.beginPath();

        ctx.moveTo(fire.x - 7, fire.y + 10);
        ctx.lineTo(fire.x, fire.y - 12 - flicker);
        ctx.lineTo(fire.x + 7, fire.y + 10);

        ctx.fill();

        // Campfire label

        ctx.fillStyle = "#ffe58a";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";

        ctx.fillText("HEAT", fire.x, fire.y - 40);

    });

}

// ==========================================
// DRAW OBSTACLES
// ==========================================

function drawObstacles() {

    if (level !== 2) return;

    obstacles.forEach(obstacle => {

        ctx.fillStyle = "#668fa5";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#a9d9ec";

        ctx.fillRect(
            obstacle.x + 10,
            obstacle.y + 10,
            obstacle.width - 20,
            obstacle.height - 20
        );

        ctx.fillStyle = "#527a90";

        ctx.fillRect(
            obstacle.x + 22,
            obstacle.y + 22,
            obstacle.width - 44,
            obstacle.height - 44
        );

        // Ice obstacle border

        ctx.strokeStyle = "#d9f3ff";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

    });

}

// ==========================================
// DRAW PLAYER
// ==========================================

function drawPlayer() {

    // Shadow

    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.beginPath();

    ctx.ellipse(
        player.x,
        player.y + 13,
        17,
        7,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Body

    ctx.fillStyle = "#27a9d9";

    ctx.fillRect(
        player.x - 11,
        player.y - 5,
        22,
        23
    );

    // Head

    ctx.fillStyle = "#ffd7b5";

    ctx.beginPath();

    ctx.arc(
        player.x,
        player.y - 12,
        10,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Winter hat

    ctx.fillStyle = "#e64b5d";

    ctx.fillRect(
        player.x - 11,
        player.y - 23,
        22,
        6
    );

    ctx.fillRect(
        player.x - 7,
        player.y - 30,
        14,
        8
    );

    // Eyes

    ctx.fillStyle = "#172b3b";

    ctx.fillRect(player.x - 5, player.y - 14, 2, 2);
    ctx.fillRect(player.x + 3, player.y - 14, 2, 2);

}

// ==========================================
// COLLISION DETECTION
// ==========================================

function isColliding(x, y) {

    if (level !== 2) return false;

    for (const obstacle of obstacles) {

        const closestX = Math.max(
            obstacle.x,
            Math.min(x, obstacle.x + obstacle.width)
        );

        const closestY = Math.max(
            obstacle.y,
            Math.min(y, obstacle.y + obstacle.height)
        );

        const dx = x - closestX;
        const dy = y - closestY;

        if (
            dx * dx + dy * dy <
            player.size * player.size / 4
        ) {
            return true;
        }

    }

    return false;

}

// ==========================================
// MOVE PLAYER
// ==========================================

function movePlayer(deltaTime) {

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;
    if (keys["a"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    // Normalize diagonal movement

    if (dx !== 0 && dy !== 0) {

        dx *= 0.7071;
        dy *= 0.7071;

    }

    const newX = player.x + dx * player.speed * deltaTime;
    const newY = player.y + dy * player.speed * deltaTime;

    // Horizontal movement

    if (
        newX > 18 &&
        newX < WIDTH - 18 &&
        !isColliding(newX, player.y)
    ) {
        player.x = newX;
    }

    // Vertical movement

    if (
        newY > 30 &&
        newY < HEIGHT - 18 &&
        !isColliding(player.x, newY)
    ) {
        player.y = newY;
    }

}

// ==========================================
// CAMPFIRE INTERACTION
// ==========================================

function checkCampfires(deltaTime) {

    heatCooldown -= deltaTime;

    campfires.forEach(fire => {

        if (!fire.active) return;

        const dx = player.x - fire.x;
        const dy = player.y - fire.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 65 && heatCooldown <= 0) {

            temperature = Math.min(
                100,
                temperature + 20
            );

            score += 10;

            fire.active = false;

            heatCooldown = 1;

            updateHUD();

            showMessage("🔥 HEAT RESTORED! +10 POINTS");

        }

    });

}

// ==========================================
// MESSAGE SYSTEM
// ==========================================

let message = "";
let messageTime = 0;

function showMessage(text) {

    message = text;
    messageTime = 2;

}

// ==========================================
// DRAW MESSAGE
// ==========================================

function drawMessage(deltaTime) {

    if (messageTime > 0) {

        messageTime -= deltaTime;

        ctx.fillStyle = "#ffe58a";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            message,
            WIDTH / 2,
            45
        );

    }

}

// ==========================================
// LEVEL 2 HAZARDS
// ==========================================

function applyHazards(deltaTime) {

    if (level !== 2) return;

    hazardCooldown -= deltaTime;

    if (hazardCooldown <= 0) {

        temperature -= 2;

        hazardCooldown = 3;

    }

}

// ==========================================
// UPDATE HUD
// ==========================================

function updateHUD() {

    temperature = Math.max(
        0,
        Math.min(100, temperature)
    );

    // Temperature bar

    temperatureBar.style.width = temperature + "%";

    temperatureText.textContent =
        Math.ceil(temperature) + "%";

    // Score

    scoreDisplay.textContent = score;

    // Timer

    timerDisplay.textContent = Math.ceil(timeLeft);

    if (timeLeft <= 10) {

        timerDisplay.style.color = "#ff3333";

    } else {

        timerDisplay.style.color = "";

    }

    // Level

    levelDisplay.textContent = level;

    // Low temperature warning

    if (temperature < 30) {

        temperatureText.style.color = "#ff3333";

        temperatureBar.style.background = "#ff3333";

    } else {

        temperatureBar.style.background =
            "linear-gradient(90deg, #ff4747, #ffcc55, #00e5ff)";

        temperatureText.style.color = "";

    }

}

// ==========================================
// UPDATE GAME
// ==========================================

function update(deltaTime) {

    if (!gameRunning) return;

    // Player movement

    movePlayer(deltaTime);

    // Temperature gradually decreases

    temperature -= 1.5 * deltaTime;

    // Campfire interaction

    checkCampfires(deltaTime);

    // Level 2 hazards

    applyHazards(deltaTime);

    // Timer

    timeLeft -= deltaTime;

    // Update HUD

    updateHUD();

    // Game over condition

    if (temperature <= 0) {

        endGame(false);

        return;

    }

    // Level completed

    if (timeLeft <= 0) {

        if (level === 1) {

            startLevelTwo();

        } else {

            endGame(true);

        }

    }

}

// ==========================================
// DRAW GAME
// ==========================================

function draw(deltaTime) {

    drawBackground();

    drawObstacles();

    drawCampfires();

    drawSnow(deltaTime);

    drawPlayer();

    drawMessage(deltaTime);

}

// ==========================================
// LEVEL 2
// ==========================================

function startLevelTwo() {

    level = 2;

    timeLeft = 60;

    temperature = Math.max(
        65,
        temperature
    );

    // Restore campfires

    createCampfires();

    // Create ice obstacles

    createObstacles();

    // Reset player position

    player.x = 450;
    player.y = 250;

    hazardCooldown = 0;

    showMessage("⚠ LEVEL 2: SNOWSTORM APPROACHING!");

    updateHUD();

}

// ==========================================
// END GAME
// ==========================================

function endGame(won) {

    gameRunning = false;
    gameOver = true;

    // Update best score

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem(
            "arcticNightBestScore",
            bestScore
        );

    }

    overlay.style.display = "flex";

    if (won) {

        overlayTitle.textContent = "🏆 YOU SURVIVED!";

        overlayMessage.innerHTML =
            "Congratulations! You survived both Arctic nights!<br>" +
            "Final Score: " + score +
            "<br>Best Score: " + bestScore;

        startButton.textContent = "PLAY AGAIN";

    } else {

        overlayTitle.textContent = "❄ YOU FROZE!";

        overlayMessage.innerHTML =
            "The Arctic was too cold. You couldn't survive the night.<br>" +
            "Final Score: " + score +
            "<br>Best Score: " + bestScore;

        startButton.textContent = "TRY AGAIN";

    }

}

// ==========================================
// START GAME
// ==========================================

function startGame() {

    // Reset game variables

    level = 1;

    score = 0;

    temperature = 100;

    timeLeft = 60;

    heatCooldown = 0;

    hazardCooldown = 0;

    gameOver = false;

    // Clear pressed keyboard keys

    for (let key in keys) {

        keys[key] = false;

    }

    // Reset player position

    player.x = 450;
    player.y = 250;

    // Create game objects

    createSnow();

    createCampfires();

    obstacles = [];

    // Update screen

    updateHUD();

    overlay.style.display = "none";

    // Start gameplay

    gameRunning = true;

    lastTime = performance.now();

    requestAnimationFrame(gameLoop);

}

// ==========================================
// MAIN GAME LOOP
// ==========================================

function gameLoop(timestamp) {

    if (!gameRunning) return;

    // Calculate time difference

    let deltaTime = (timestamp - lastTime) / 1000;

    lastTime = timestamp;

    // Prevent large time jumps

    deltaTime = Math.min(deltaTime, 0.05);

    // Update game

    update(deltaTime);

    // Draw game

    draw(deltaTime);

    // Continue game loop

    if (gameRunning) {

        requestAnimationFrame(gameLoop);

    }

}

// ==========================================
// BUTTON EVENTS
// ==========================================

// Start button

startButton.addEventListener("click", startGame);

// Restart button

restartButton.addEventListener("click", startGame);

// ==========================================
// INITIAL SCREEN
// ==========================================

createSnow();

drawBackground();

drawSnow(0);

drawCampfires();

drawPlayer();

updateHUD();