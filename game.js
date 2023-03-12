const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const GRAVITY = 0.35;
const FLAP = -6.5;
const PIPE_SPEED = 2.5;
const PIPE_SPAWN = 140;
const GAP = 130;

let bird, pipes, score, highScore, frame, state, framesSincePipe;

function reset() {
  bird = { x: 60, y: canvas.height / 2, vy: 0, size: 18 };
  pipes = [];
  score = 0;
  frame = 0;
  framesSincePipe = 0;
  state = 'play';
}

function loadHighScore() {
  highScore = parseInt(localStorage.getItem('sloppy-high') || '0', 10) || 0;
}

function saveHighScore() {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('sloppy-high', String(highScore));
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(Math.min(Math.max(bird.vy * 0.05, -0.5), 0.5));
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.arc(0, 0, bird.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.arc(6, -5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(5, -6, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.arc(5, -6, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPipes() {
  ctx.fillStyle = '#27ae60';
  for (const p of pipes) {
    ctx.fillRect(p.x, 0, p.w, p.top);
    ctx.fillRect(p.x, canvas.height - p.bottom, p.w, p.bottom);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(p.x, p.top - 24, p.w, 24);
    ctx.fillRect(p.x, canvas.height - p.bottom, p.w, 24);
    ctx.fillStyle = '#27ae60';
  }
}

function drawScore() {
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(score, 20, 40);
}

function spawnPipe() {
  const min = 40;
  const max = canvas.height - GAP - min;
  const top = Math.floor(Math.random() * (max - min + 1)) + min;
  pipes.push({ x: canvas.width, w: 48, top, bottom: canvas.height - top - GAP, passed: false });
}

function update() {
  if (state !== 'play') return;

  bird.vy += GRAVITY;
  bird.y += bird.vy;

  if (framesSincePipe >= PIPE_SPAWN) {
    spawnPipe();
    framesSincePipe = 0;
  } else {
    framesSincePipe++;
  }

  for (const p of pipes) {
    p.x -= PIPE_SPEED;

    if (!p.passed && p.x + p.w < bird.x) {
      p.passed = true;
      score++;
    }

    const inX = bird.x + bird.size > p.x && bird.x - bird.size < p.x + p.w;
    const inY = bird.y - bird.size < p.top || bird.y + bird.size > canvas.height - p.bottom;

    if (inX && inY) {
      gameOver();
      return;
    }
  }

  if (bird.y + bird.size > canvas.height || bird.y - bird.size < 0) {
    gameOver();
  }

  pipes = pipes.filter(p => p.x + p.w > -20);

  frame++;
}

function gameOver() {
  state = 'over';
  saveHighScore();
  document.getElementById('msg').textContent = 'game over - press space or click restart';
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawPipes();
  drawBird();
  drawScore();
  document.getElementById('high').textContent = highScore;
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function flap() {
  if (state === 'play') {
    bird.vy = FLAP;
  } else {
    reset();
  }
}

function share() {
  const text = `i scored ${score} on sloppy js flippy bird. can you beat me?`;
  if (navigator.share) {
    navigator.share({ title: 'sloppy js', text }).catch(() => {});
  } else {
    navigator.clipboard.writeText(text);
    alert('score copied, paste it anywhere');
  }
}

canvas.addEventListener('mousedown', flap);
document.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    flap();
  }
});
document.getElementById('share').addEventListener('click', share);

loadHighScore();
reset();
loop();
