import { Board } from './board.js';
import { Piece } from './piece.js';

// --- Тохиргоо ---
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const BLOCK_SIZE = 30;
const COLS = 10;
const ROWS = 20;

canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;
ctx.scale(BLOCK_SIZE, BLOCK_SIZE);

const holdCtx = document.getElementById('hold-canvas').getContext('2d');
const nextCtx = document.getElementById('next-canvas').getContext('2d');
[holdCtx, nextCtx].forEach(c => c.scale(BLOCK_SIZE, BLOCK_SIZE));

// --- Тоглоомын тохиргоо (DAS/ARR) ---
const DAS_DELAY = 165;
const ARR_SPEED = 45;

// --- Төлөв (State) ---
let board, piece, nextPiece, holdPiece, canHold, requestId;
let keyStates = {};
let lastMoveTime = 0;
let dasTimer = 0;
let isGameOver = false; // Тоглоом дууссан эсэхийг хянах чухал хувьсагч
let highScore = localStorage.getItem('tetris-high-score') || 0;

let account = { score: 0, lines: 0, level: 0 };
let time = { start: 0, elapsed: 0, level: 1000 };

// --- Эхлүүлэх функц ---
function init() {
    board = new Board(ctx);
    nextPiece = new Piece(ctx);
    piece = new Piece(ctx);
    holdPiece = null;
    canHold = true;
    isGameOver = false; // Дахин эхлэхэд false болгоно
    account = { score: 0, lines: 0, level: 0 };
    time = { start: 0, elapsed: 0, level: 1000 };
    document.getElementById('high-score').innerText = highScore;
    updateUI();
}

const moves = {
    ArrowLeft: p => ({ ...p, x: p.x - 1 }),
    ArrowRight: p => ({ ...p, x: p.x + 1 }),
    ArrowDown: p => ({ ...p, y: p.y + 1 }),
    ArrowUp: p => {
        let shape = JSON.parse(JSON.stringify(p.shape));
        for (let y = 0; y < shape.length; ++y) {
            for (let x = 0; x < y; ++x) {
                [shape[x][y], shape[y][x]] = [shape[y][x], shape[x][y]];
            }
        }
        shape.forEach(row => row.reverse());
        return { ...p, shape };
    },
    ' ': p => {
        let tempP = { ...p };
        while (board.valid(moves['ArrowDown'](tempP))) tempP = moves['ArrowDown'](tempP);
        return tempP;
    }
};

function handleMove(key) {
    if (isGameOver || !moves[key]) return; // Тоглоом дууссан бол хөдөлгөөн хийхгүй

    let p = moves[key](piece);
    if (board.valid(p)) {
        piece.move(p);
        if (key === 'ArrowUp') piece.shape = p.shape;
        if (key === ' ') if (!freezeAndReplace()) gameOver();
    } else if (key === 'ArrowDown') {
        if (!freezeAndReplace()) gameOver();
    }
}

function handleInput(now) {
    if (isGameOver) return; // Тоглоом дууссан бол товчлуур ажиллахгүй

    const isLeft = keyStates['ArrowLeft'];
    const isRight = keyStates['ArrowRight'];
    const isDown = keyStates['ArrowDown'];

    if (isLeft || isRight) {
        if (dasTimer === 0) {
            handleMove(isLeft ? 'ArrowLeft' : 'ArrowRight');
            dasTimer = now;
            lastMoveTime = now + DAS_DELAY;
        } else if (now > lastMoveTime) {
            handleMove(isLeft ? 'ArrowLeft' : 'ArrowRight');
            lastMoveTime = now + ARR_SPEED;
        }
    }
    if (isDown && now > lastMoveTime) {
        handleMove('ArrowDown');
        lastMoveTime = now + 40;
    }
}

function hold() {
    if (isGameOver || !canHold) return;
    if (!holdPiece) {
        holdPiece = piece;
        piece = nextPiece;
        nextPiece = new Piece(ctx);
    } else {
        const temp = piece;
        piece = holdPiece;
        holdPiece = temp;
    }
    piece.x = 3; piece.y = 0;
    canHold = false;
}

function freezeAndReplace() {
    board.freeze(piece);
    const lines = board.clearLines();
    if (lines > 0) {
        const linePoints = [0, 100, 300, 500, 800];
        account.score += linePoints[lines] * (account.level + 1);
        account.lines += lines;
        account.level = Math.floor(account.lines / 10);
        time.level = Math.max(100, 1000 - (account.level * 100));
        updateUI();
    }
    piece = nextPiece;
    nextPiece = new Piece(ctx);
    canHold = true;
    return board.valid(piece);
}

function updateUI() {
    document.getElementById('score').innerText = account.score;
    document.getElementById('lines').innerText = account.lines;
    document.getElementById('level').innerText = account.level;
}

function gameOver() {
    isGameOver = true; // Төлөвийг зогсооно
    if (requestId) {
        cancelAnimationFrame(requestId);
        requestId = null;
    }

    if (account.score > highScore) {
        highScore = account.score;
        localStorage.setItem('tetris-high-score', highScore);
        document.getElementById('high-score').innerText = highScore;
    }
    document.getElementById('game-over-screen').style.display = 'flex';
}

function resetGame() {
    document.getElementById('game-over-screen').style.display = 'none';
    init();
    animate(); // Шинээр гогцоог эхлүүлнэ
}

function drawPreview(pCtx, pPiece) {
    pCtx.clearRect(0, 0, 4, 4);
    if (!pPiece) return;
    pCtx.fillStyle = pPiece.color;
    pPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value > 0) pCtx.fillRect(x, y, 1, 1);
        });
    });
}

function animate(now = 0) {
    if (isGameOver) return; // Хэрэв тоглоом дууссан бол loop-ийг үргэлжлүүлэхгүй

    handleInput(now);
    time.elapsed = now - time.start;

    if (time.elapsed > time.level) {
        time.start = now;
        handleMove('ArrowDown');
    }

    ctx.clearRect(0, 0, COLS, ROWS);
    board.draw();
    piece.drawGhost(board);
    piece.draw();
    drawPreview(nextCtx, nextPiece);
    drawPreview(holdCtx, holdPiece);

    requestId = requestAnimationFrame(animate);
}

// --- Event Listeners ---
document.addEventListener('keydown', e => {
    if (isGameOver) return;
    keyStates[e.key] = true;
    if (e.key === 'ArrowUp') handleMove('ArrowUp');
    if (e.key === ' ') handleMove(' ');
    if (e.key === 'Shift') { e.preventDefault(); hold(); }
});

document.addEventListener('keyup', e => {
    keyStates[e.key] = false;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dasTimer = 0;
});

document.getElementById('restart-btn').addEventListener('click', resetGame);

// Тоглоомыг эхлүүлэх
init();
animate();