const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const helpOverlay = document.getElementById('helpOverlay');
const closeHelpButton = document.getElementById('closeHelp');

const player1 = {
    x: 100, y: 300, width: 20, height: 50, speed: 5, health: 100, swordCooldown: 0, gunCooldown: 0, bullets: 6, facing: 1, roundsWon: 0
};
const player2 = {
    x: 700, y: 300, width: 20, height: 50, speed: 5, health: 100, swordCooldown: 0, gunCooldown: 0, bullets: 6, facing: -1, roundsWon: 0
};
const projectiles = [];
const roundsToWin = 2;
let announcementFrames = 0;
let gameActive = true;
let roundWinner = null;
let matchWinner = null;

const swordCooldownFrames = 20;

function drawPlayer(player) {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y);
    ctx.scale(player.facing, 1);
    ctx.strokeStyle = player === player1 ? '#234aa0' : '#a73142';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.arc(0, 7, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 31);
    ctx.lineTo(-8, 48);
    ctx.moveTo(0, 31);
    ctx.lineTo(8, 48);
    ctx.moveTo(0, 19);
    ctx.lineTo(-8, 27);
    ctx.stroke();

    const restAngle = -0.65;
    const swingProgress = 1 - player.swordCooldown / swordCooldownFrames;
    const swordAngle = player.swordCooldown === 0 ? restAngle :
        restAngle - Math.sin(swingProgress * 2 * Math.PI) * 1.2;
    ctx.translate(0, 19);
    ctx.rotate(swordAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, 0);
    ctx.stroke();
    ctx.strokeStyle = '#272b33';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(28, 0);
    ctx.moveTo(14, -3);
    ctx.lineTo(14, 3);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'red';
    ctx.fillRect(player.x, player.y - 10, player.width, 10);
    ctx.fillStyle = 'blue';
    ctx.fillRect(player.x, player.y - 20, player.width, 10);
    ctx.fillStyle = 'green';
    ctx.fillRect(player.x, player.y - 30, player.width, 10);
}

function drawProjectile(projectile) {
    ctx.fillStyle = 'orange';
    ctx.fillRect(projectile.x, projectile.y, 10, 10);
}

function updateProjectiles() {
    for (let i = 0; i < projectiles.length; i++) {
        projectiles[i].x += projectiles[i].speed * projectiles[i].facing;
        if (projectiles[i].x < 0 || projectiles[i].x > canvas.width) {
            projectiles.splice(i, 1);
            i--;
        }
    }
}

function checkCollisions() {
    for (let i = 0; i < projectiles.length; i++) {
        if (projectiles[i].facing === 1 && projectiles[i].x + 10 > player2.x && projectiles[i].x < player2.x + player2.width && projectiles[i].y + 10 > player2.y && projectiles[i].y < player2.y + player2.height) {
            player2.health -= 10;
            player2.x += 20 * projectiles[i].facing;
            projectiles.splice(i, 1);
            i--;
        } else if (projectiles[i].facing === -1 && projectiles[i].x < player1.x + player1.width && projectiles[i].x + 10 > player1.x && projectiles[i].y + 10 > player1.y && projectiles[i].y < player1.y + player1.height) {
            player1.health -= 10;
            player1.x += 20 * projectiles[i].facing;
            projectiles.splice(i, 1);
            i--;
        }
    }
}

// Called once when a swing starts, so holding the key cannot damage every frame.
function swingSword(attacker, defender) {
    const overlapping = attacker.x + attacker.width > defender.x && attacker.x < defender.x + defender.width &&
        attacker.y + attacker.height > defender.y && attacker.y < defender.y + defender.height;
    if (overlapping) {
        defender.health -= 20;
        defender.x += 30 * attacker.facing;
    }
}

function updateCooldowns() {
    for (const player of [player1, player2]) {
        if (player.swordCooldown > 0) player.swordCooldown--;
        if (player.gunCooldown > 0) player.gunCooldown--;
    }
}

function checkRoundWinner() {
    if (player1.health <= 0) {
        roundWinner = 2;
        announcementFrames = 90;
        player1.health = 100;
        player2.health = 100;
        player1.x = 100;
        player2.x = 700;
        player1.bullets = 6;
        player2.bullets = 6;
        player2.roundsWon++;
        if (player2.roundsWon === roundsToWin) {
            matchWinner = 2;
            gameActive = false;
        }
    } else if (player2.health <= 0) {
        roundWinner = 1;
        announcementFrames = 90;
        player1.health = 100;
        player2.health = 100;
        player1.x = 100;
        player2.x = 700;
        player1.bullets = 6;
        player2.bullets = 6;
        player1.roundsWon++;
        if (player1.roundsWon === roundsToWin) {
            matchWinner = 1;
            gameActive = false;
        }
    }
}

function drawHUD() {
    ctx.fillStyle = 'black';
    ctx.fillText(`Player 1: ${player1.health} HP, ${player1.bullets} bullets`, 10, 20);
    ctx.fillText(`Player 2: ${player2.health} HP, ${player2.bullets} bullets`, 10, 40);
    ctx.fillText(`Rounds: ${player1.roundsWon} - ${player2.roundsWon}`, 10, 60);
}

function drawAnnouncements() {
    if (roundWinner && !matchWinner && announcementFrames > 0) {
        ctx.fillStyle = 'black';
        ctx.fillText(`Player ${roundWinner} wins the round!`, canvas.width / 2 - 50, canvas.height / 2);
    }
    if (matchWinner) {
        ctx.fillStyle = 'black';
        ctx.fillText(`Player ${matchWinner} wins the match!`, canvas.width / 2 - 50, canvas.height / 2 + 20);
        ctx.fillText('Click to restart', canvas.width / 2 - 50, canvas.height / 2 + 40);
    }
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPlayer(player1);
    drawPlayer(player2);
    projectiles.forEach(drawProjectile);
    drawHUD();
    drawAnnouncements();
}

function gameLoop() {
    updateCooldowns();
    if (announcementFrames > 0) announcementFrames--;
    updateProjectiles();
    checkCollisions();
    checkRoundWinner();
    render();
    if (gameActive) {
        requestAnimationFrame(gameLoop);
    }
}

function handleKeyDown(event) {
    if (event.code === 'KeyW' && player1.y > 0) player1.y -= player1.speed;
    if (event.code === 'KeyA' && player1.x > 0) player1.x -= player1.speed;
    if (event.code === 'KeyS' && player1.y < canvas.height - player1.height) player1.y += player1.speed;
    if (event.code === 'KeyD' && player1.x < canvas.width - player1.width) player1.x += player1.speed;
    if (event.code === 'ArrowUp' && player2.y > 0) player2.y -= player2.speed;
    if (event.code === 'ArrowLeft' && player2.x > 0) player2.x -= player2.speed;
    if (event.code === 'ArrowDown' && player2.y < canvas.height - player2.height) player2.y += player2.speed;
    if (event.code === 'ArrowRight' && player2.x < canvas.width - player2.width) player2.x += player2.speed;
    if (event.code === 'KeyF' && player1.swordCooldown === 0) {
        player1.swordCooldown = swordCooldownFrames;
        swingSword(player1, player2);
    }
    if (event.code === 'KeyG' && player1.gunCooldown === 0 && player1.bullets > 0) {
        player1.gunCooldown = 30;
        projectiles.push({ x: player1.x + player1.width, y: player1.y + player1.height / 2, speed: 10, facing: 1 });
        player1.bullets--;
    }
    if (event.code === 'KeyK' && player2.swordCooldown === 0) {
        player2.swordCooldown = swordCooldownFrames;
        swingSword(player2, player1);
    }
    if (event.code === 'KeyL' && player2.gunCooldown === 0 && player2.bullets > 0) {
        player2.gunCooldown = 30;
        projectiles.push({ x: player2.x, y: player2.y + player2.height / 2, speed: 10, facing: -1 });
        player2.bullets--;
    }
}

function handleReload(event) {
    if (event.code === 'KeyR' && player1.bullets < 6) {
        player1.bullets = 6;
    }
    if (event.code === 'KeyR' && player2.bullets < 6) {
        player2.bullets = 6;
    }
}

function handleRestart() {
    if (matchWinner) {
        player1.health = 100;
        player2.health = 100;
        player1.x = 100;
        player2.x = 700;
        player1.bullets = 6;
        player2.bullets = 6;
        player1.roundsWon = 0;
        player2.roundsWon = 0;
        roundWinner = null;
        matchWinner = null;
        projectiles.length = 0;
        gameActive = true;
        gameLoop();
    }
}

canvas.addEventListener('click', handleRestart);
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keydown', handleReload);
closeHelpButton.addEventListener('click', () => helpOverlay.style.display = 'none');

function resizeCanvas() {
    canvas.width = window.innerWidth * 0.8;
    canvas.height = window.innerHeight * 0.8;
    render();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
gameLoop();
