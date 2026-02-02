const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highscoreEl = document.getElementById('highscore');
const speedSelect = document.getElementById('speed');
const startBtn = document.getElementById('start-btn');

const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

const gridSize = 20;
const tileCount = canvas.width / gridSize;
let snake, direction, food, score, gameOver, moveQueued, interval, speed, highscore;

function randomFood() {
    let newFood;
    while (true) {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) break;
    }
    return newFood;
}

function draw() {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Еда
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    // Змейка
    ctx.fillStyle = '#2ecc40';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
    });
}

function update() {
    if (gameOver) return;
    if (moveQueued) {
        direction = moveQueued;
        moveQueued = null;
    }
    if (direction.x === 0 && direction.y === 0) return; // Не двигаемся
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    // Проверка на столкновения
    if (
        head.x < 0 || head.x >= tileCount ||
        head.y < 0 || head.y >= tileCount ||
        snake.some(s => s.x === head.x && s.y === head.y)
    ) {
        gameOver = true;
        scoreEl.textContent = 'Игра окончена! Счёт: ' + score;
        if (score > highscore) {
            highscore = score;
            localStorage.setItem('snake_highscore', highscore);
            highscoreEl.textContent = 'Рекорд: ' + highscore;
        }
        startBtn.disabled = false;
        speedSelect.disabled = false;
        return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreEl.textContent = 'Счёт: ' + score;
        food = randomFood();
    } else {
        snake.pop();
    }
}

function gameLoop() {
    update();
    draw();
    if (!gameOver) {
        interval = setTimeout(gameLoop, speed);
    }
}

function startGame() {
    snake = [{ x: 10, y: 10 }];
    direction = { x: 0, y: 0 };
    food = randomFood();
    score = 0;
    gameOver = false;
    moveQueued = null;
    speed = parseInt(speedSelect.value, 10);
    scoreEl.textContent = 'Счёт: 0';
    highscore = parseInt(localStorage.getItem('snake_highscore') || '0', 10);
    highscoreEl.textContent = 'Рекорд: ' + highscore;
    clearTimeout(interval);
    draw();
    startBtn.disabled = true;
    speedSelect.disabled = true;
    setTimeout(gameLoop, 300); // небольшая задержка перед стартом
}

startBtn.addEventListener('click', startGame);

// Клавиатура
let lastDir = { x: 0, y: 0 };
document.addEventListener('keydown', e => {
    let newDir;
    if (e.key === 'ArrowUp' && direction.y !== 1) newDir = { x: 0, y: -1 };
    else if (e.key === 'ArrowDown' && direction.y !== -1) newDir = { x: 0, y: 1 };
    else if (e.key === 'ArrowLeft' && direction.x !== 1) newDir = { x: -1, y: 0 };
    else if (e.key === 'ArrowRight' && direction.x !== -1) newDir = { x: 1, y: 0 };
    if (newDir) moveQueued = newDir;
});

// Мобильные кнопки
btnUp.addEventListener('touchstart', e => { e.preventDefault(); if (direction.y !== 1) moveQueued = { x: 0, y: -1 }; });
btnDown.addEventListener('touchstart', e => { e.preventDefault(); if (direction.y !== -1) moveQueued = { x: 0, y: 1 }; });
btnLeft.addEventListener('touchstart', e => { e.preventDefault(); if (direction.x !== 1) moveQueued = { x: -1, y: 0 }; });
btnRight.addEventListener('touchstart', e => { e.preventDefault(); if (direction.x !== -1) moveQueued = { x: 1, y: 0 }; });

// Для кликов мышкой (на всякий случай)
btnUp.addEventListener('click', () => { if (direction.y !== 1) moveQueued = { x: 0, y: -1 }; });
btnDown.addEventListener('click', () => { if (direction.y !== -1) moveQueued = { x: 0, y: 1 }; });
btnLeft.addEventListener('click', () => { if (direction.x !== 1) moveQueued = { x: -1, y: 0 }; });
btnRight.addEventListener('click', () => { if (direction.x !== -1) moveQueued = { x: 1, y: 0 }; });

// Свайпы на canvas
let touchStartX = null, touchStartY = null;
canvas.addEventListener('touchstart', function(e) {
    if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }
}, {passive: false});
canvas.addEventListener('touchend', function(e) {
    if (touchStartX === null || touchStartY === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
        // Горизонтальный свайп
        if (dx > 20 && direction.x !== -1) moveQueued = { x: 1, y: 0 };
        else if (dx < -20 && direction.x !== 1) moveQueued = { x: -1, y: 0 };
    } else {
        // Вертикальный свайп
        if (dy > 20 && direction.y !== -1) moveQueued = { x: 0, y: 1 };
        else if (dy < -20 && direction.y !== 1) moveQueued = { x: 0, y: -1 };
    }
    touchStartX = null;
    touchStartY = null;
}, {passive: false});

// Автофокус на canvas для клавиатуры
canvas.tabIndex = 0;
canvas.focus();

// Показываем рекорд при загрузке
highscore = parseInt(localStorage.getItem('snake_highscore') || '0', 10);
highscoreEl.textContent = 'Рекорд: ' + highscore;
draw(); 