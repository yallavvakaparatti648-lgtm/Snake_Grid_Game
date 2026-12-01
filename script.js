

const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("high-score");
const statusDisplay = document.getElementById("status");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const startButton = document.getElementById("start-btn");
const restartButton = document.getElementById("restart-btn");

const SIZE = 20;
const CELL = canvas.width / SIZE;
const INITIAL_SPEED = 140;

let snake;
let food;
let direction;
let nextDirection;
let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
let gameInterval = null;
let running = false;
let gameStarted = false;

// Display saved high score
highScoreDisplay.textContent = "Best: " + highScore;

// Initialize game
function initializeGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    running = false;
    gameStarted = false;

    scoreDisplay.textContent = score;
    statusDisplay.textContent = "Press START to play";

    createFood();
    drawGame();

    overlay.classList.remove("hidden");
    overlayTitle.textContent = "Snake Game";
    overlayMessage.textContent =
        "Eat food, grow longer, and avoid collisions!";
    startButton.textContent = "START GAME";
}

// Create food randomly
function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * SIZE),
            y: Math.floor(Math.random() * SIZE)
        };
    } while (
        snake.some(segment =>
            segment.x === food.x && segment.y === food.y
        )
    );
}

// Draw background grid
function drawGrid() {
    ctx.strokeStyle = "#15271d";
    ctx.lineWidth = 1;

    for (let i = 0; i <= SIZE; i++) {
        ctx.beginPath();

        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, canvas.height);

        ctx.moveTo(0, i * CELL);
        ctx.lineTo(canvas.width, i * CELL);

        ctx.stroke();
    }
}

// Draw snake
function drawSnake() {
    snake.forEach((segment, index) => {
        const padding = 2;

        if (index === 0) {
            // Snake head
            ctx.fillStyle = "#9bffb6";
        } else {
            // Snake body
            ctx.fillStyle = "#42d879";
        }

        ctx.fillRect(
            segment.x * CELL + padding,
            segment.y * CELL + padding,
            CELL - padding * 2,
            CELL - padding * 2
        );

        if (index === 0) {
            // Draw eyes
            ctx.fillStyle = "#07110d";

            const eyeSize = 3;

            ctx.fillRect(
                segment.x * CELL + 5,
                segment.y * CELL + 5,
                eyeSize,
                eyeSize
            );

            ctx.fillRect(
                segment.x * CELL + 12,
                segment.y * CELL + 5,
                eyeSize,
                eyeSize
            );
        }
    });
}

// Draw food
function drawFood() {
    const centerX = food.x * CELL + CELL / 2;
    const centerY = food.y * CELL + CELL / 2;

    ctx.fillStyle = "#ff626e";

    ctx.beginPath();
    ctx.arc(centerX, centerY, CELL * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Food glow
    ctx.shadowColor = "#ff626e";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(centerX, centerY, CELL * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
}

// Draw complete game
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#08120c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawFood();
    drawSnake();
}

// Change direction
function changeDirection(newDirection) {
    if (!running) {
        return;
    }

    // Prevent moving directly backwards
    if (
        newDirection.x === -direction.x &&
        newDirection.y === -direction.y
    ) {
        return;
    }

    nextDirection = newDirection;
}

// Move snake
function updateGame() {
    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Check wall collision
    if (
        head.x < 0 ||
        head.x >= SIZE ||
        head.y < 0 ||
        head.y >= SIZE
    ) {
        endGame();
        return;
    }

    const eating = head.x === food.x && head.y === food.y;

    // Check body collision
    // If not eating, the tail moves away, so it can be entered.
    const bodyToCheck = eating ? snake : snake.slice(0, -1);

    if (
        bodyToCheck.some(segment =>
            segment.x === head.x && segment.y === head.y
        )
    ) {
        endGame();
        return;
    }

    // Add new head
    snake.unshift(head);

    if (eating) {
        score += 10;
        scoreDisplay.textContent = score;

        createFood();

        // Increase speed gradually
        changeSpeed();
    } else {
        // Remove tail
        snake.pop();
    }

    drawGame();
}

// Increase game speed
function changeSpeed() {
    clearInterval(gameInterval);

    const speed = Math.max(65, INITIAL_SPEED - score / 5);

    gameInterval = setInterval(updateGame, speed);
}

// Start game
function startGame() {
    if (running) return;

    if (!gameStarted) {
        initializeGame();
    }

    gameStarted = true;
    running = true;

    overlay.classList.add("hidden");
    statusDisplay.textContent = "Game Running";

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    clearInterval(gameInterval);
    gameInterval = setInterval(updateGame, INITIAL_SPEED);
}

// Game over
function endGame() {
    running = false;

    clearInterval(gameInterval);

    statusDisplay.textContent = "Game Over";

    if (score > highScore) {
        highScore = score;

        localStorage.setItem("snakeHighScore", highScore);
        highScoreDisplay.textContent = "Best: " + highScore;
    }

    overlay.classList.remove("hidden");

    overlayTitle.textContent = "Game Over!";
    overlayMessage.textContent =
        "Your score is " + score + ". Try again!";
    startButton.textContent = "PLAY AGAIN";
}

// Restart game
function restartGame() {
    clearInterval(gameInterval);
    initializeGame();
    startGame();
}

// Keyboard controls
document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    const directions = {
        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },

        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },

        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },

        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 }
    };

    if (directions[key]) {
        event.preventDefault();

        if (!running && !gameStarted) {
            startGame();
        }

        changeDirection(directions[key]);
    }
});

// Mobile control buttons
document.querySelectorAll(".control-btn").forEach(button => {
    button.addEventListener("click", function() {
        const value = button.dataset.direction;

        const directions = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }
        };

        if (!running && !gameStarted) {
            startGame();
        }

        changeDirection(directions[value]);
    });
});

// Start button
startButton.addEventListener("click", function() {
    if (gameStarted && !running) {
        restartGame();
    } else {
        startGame();
    }
});

// Restart button
restartButton.addEventListener("click", restartGame);

// Start with initial screen
initializeGame();
