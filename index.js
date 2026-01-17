const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

const keys = {};
let gameOver = false;
let score = 0;
let timeElapsed = 0;

const inputs = {
    name: document.getElementById("playerName"),
    pSpeed: document.getElementById("playerSpeed"),
    eSpeed: document.getElementById("enemySpeed"),
    minS: document.getElementById("enemyMinSize"),
    maxS: document.getElementById("enemyMaxSize")
};

document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

let player = { x: 400, y: 300, radius: 20 };
let enemies = [];
let enemyImage = new Image();
let bgImage = new Image();
let enemySpawnInterval = 800;
let enemySpawnTimer, scoreTimer;

// 이미지 로직
document.getElementById("enemyImageInput").onchange = e => {
    const file = e.target.files[0];
    if (file) { const reader = new FileReader(); reader.onload = ev => enemyImage.src = ev.target.result; reader.readAsDataURL(file); }
};
document.getElementById("bgImageInput").onchange = e => {
    const file = e.target.files[0];
    if (file) { const reader = new FileReader(); reader.onload = ev => bgImage.src = ev.target.result; reader.readAsDataURL(file); }
};

function createEnemy() {
    const size = Math.random() * (Number(inputs.maxS.value) - Number(inputs.minS.value)) + Number(inputs.minS.value);
    
    // 난이도 핵심: 시간이 지날수록 속도가 기하급수적으로 증가
    const speedBoost = Math.floor(timeElapsed / 5); // 5초마다 속도 증가
    const speed = Number(inputs.eSpeed.value) + speedBoost;

    const dir = Math.floor(Math.random() * 4);
    let x, y, vx, vy;
    if (dir === 0) { x = Math.random() * canvas.width; y = -size; vx = 0; vy = speed; }
    else if (dir === 1) { x = Math.random() * canvas.width; y = canvas.height + size; vx = 0; vy = -speed; }
    else if (dir === 2) { x = -size; y = Math.random() * canvas.height; vx = speed; vy = 0; }
    else { x = canvas.width + size; y = Math.random() * canvas.height; vx = -speed; vy = 0; }

    enemies.push({ x, y, vx, vy, size });
}

function initGame() {
    gameOver = false;
    score = 0;
    timeElapsed = 0;
    enemies = [];
    enemySpawnInterval = 800;
    player.x = 400;
    player.y = 300;
    restartBtn.style.display = "none";

    if (enemySpawnTimer) clearInterval(enemySpawnTimer);
    if (scoreTimer) clearInterval(scoreTimer);

    enemySpawnTimer = setInterval(createEnemy, enemySpawnInterval);
    scoreTimer = setInterval(() => {
        if (!gameOver) {
            score++;
            timeElapsed++;

            // 5초마다 생성 속도 15%씩 감소 (점점 더 많이 나옴)
            if (timeElapsed % 5 === 0 && enemySpawnInterval > 100) {
                enemySpawnInterval = Math.max(100, enemySpawnInterval * 0.85);
                clearInterval(enemySpawnTimer);
                enemySpawnTimer = setInterval(createEnemy, enemySpawnInterval);
            }
        }
    }, 1000);
}

function update() {
    if (gameOver) return;
    const s = Number(inputs.pSpeed.value);
    if (keys["w"]) player.y -= s;
    if (keys["s"]) player.y += s;
    if (keys["a"]) player.x -= s;
    if (keys["d"]) player.x += s;

    player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));

    enemies.forEach(e => {
        e.x += e.vx; e.y += e.vy;
        const dx = player.x - (e.x + e.size/2);
        const dy = player.y - (e.y + e.size/2);
        if (Math.sqrt(dx*dx + dy*dy) < player.radius + e.size/2.2) {
            gameOver = true;
            restartBtn.style.display = "block";
        }
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (bgImage.src) ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

    // 점수 및 시간 표시
    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";
    ctx.fillText(`버틴 시간: ${score}초`, 20, 35);

    // 플레이어
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI*2);
    ctx.fillStyle = "#00ff00";
    ctx.fill();
    ctx.closePath();

    ctx.fillStyle = "black";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(inputs.name.value, player.x, player.y + 5);

    // 장애물
    enemies.forEach(e => {
        if (enemyImage.src) ctx.drawImage(enemyImage, e.x, e.y, e.size, e.size);
        else { ctx.fillStyle = "red"; ctx.fillRect(e.x, e.y, e.size, e.size); }
    });

    if (gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0,0,canvas.width, canvas.height);
        ctx.fillStyle = "white";
        ctx.font = "50px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", canvas.width/2, canvas.height/2 - 20);
        ctx.font = "25px Arial";
        ctx.fillText(`${score}초 동안 살아남았습니다!`, canvas.width/2, canvas.height/2 + 30);
    }
}

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
restartBtn.onclick = initGame;
initGame();
gameLoop();