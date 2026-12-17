const boardEl = document.getElementById("board");
const cells = Array.from(document.querySelectorAll(".cell"));
const statusBanner = document.getElementById("status");
const statusText = document.getElementById("status-text");
const statusDot = statusBanner.querySelector(".status-dot");

const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");
const cardX = document.getElementById("card-x");
const cardO = document.getElementById("card-o");
const labelO = document.getElementById("label-o");

const newRoundBtn = document.getElementById("new-round");
const resetScoresBtn = document.getElementById("reset-scores");
const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));

const WIN_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let mode = "pvp"; // "pvp" | "ai"
let aiPending = false;
let aiTimeoutId = null;

const scores = { X: 0, O: 0, draw: 0 };

function updateScoreboard() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
}

function updateTurnIndicators() {
    boardEl.dataset.turn = gameOver ? "" : currentPlayer;
    cardX.classList.toggle("is-turn", !gameOver && currentPlayer === "X");
    cardO.classList.toggle("is-turn", !gameOver && currentPlayer === "O");
}

function setStatus(text, stateClass, dotClass) {
    statusText.textContent = text;
    statusBanner.classList.remove("is-win", "is-draw");
    if (stateClass) statusBanner.classList.add(stateClass);

    statusDot.className = "status-dot";
    if (dotClass) statusDot.classList.add(dotClass);
}

function findWinner(state) {
    for (const line of WIN_LINES) {
        const [a, b, c] = line;
        if (state[a] && state[a] === state[b] && state[a] === state[c]) {
            return { winner: state[a], line };
        }
    }
    return null;
}

function finishWin({ winner, line }) {
    gameOver = true;
    scores[winner] += 1;
    updateScoreboard();

    cells.forEach((cell, idx) => {
        cell.disabled = true;
        if (line.includes(idx)) {
            cell.classList.add("is-winner");
        } else {
            cell.classList.add("is-dimmed");
        }
    });

    const winnerLabel = mode === "ai" && winner === "O" ? "AI (O)" : `Player ${winner}`;
    setStatus(`${winnerLabel} wins!`, "is-win", "win");
    updateTurnIndicators();
}

function finishDraw() {
    gameOver = true;
    scores.draw += 1;
    updateScoreboard();

    cells.forEach((cell) => {
        cell.disabled = true;
        cell.classList.add("is-draw");
    });

    setStatus("It's a draw!", "is-draw", "draw");
    updateTurnIndicators();
}

function applyMove(index, player) {
    if (gameOver || board[index] !== "") return false;

    board[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player === "X" ? "is-x" : "is-o");
    cell.disabled = true;
    cell.setAttribute("aria-label", `${cell.getAttribute("aria-label")}, ${player}`);

    const winResult = findWinner(board);
    if (winResult) {
        finishWin(winResult);
        return true;
    }

    if (board.every((val) => val !== "")) {
        finishDraw();
        return true;
    }

    currentPlayer = player === "X" ? "O" : "X";
    const turnLabel =
        mode === "ai" && currentPlayer === "O"
            ? "AI is thinking..."
            : `Player ${currentPlayer}'s turn`;
    setStatus(turnLabel, "", currentPlayer.toLowerCase());
    updateTurnIndicators();
    return true;
}

function minimax(state, depth, isMaximizing) {
    const winResult = findWinner(state);
    if (winResult) {
        return winResult.winner === "O" ? 10 - depth : depth - 10;
    }
    if (state.every((val) => val !== "")) {
        return 0;
    }

    if (isMaximizing) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (state[i] === "") {
                state[i] = "O";
                best = Math.max(best, minimax(state, depth + 1, false));
                state[i] = "";
            }
        }
        return best;
    }

    let best = Infinity;
    for (let i = 0; i < 9; i++) {
        if (state[i] === "") {
            state[i] = "X";
            best = Math.min(best, minimax(state, depth + 1, true));
            state[i] = "";
        }
    }
    return best;
}

function getBestAiMove() {
    let bestScore = -Infinity;
    let bestMove = -1;
    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O";
            const score = minimax(board, 0, false);
            board[i] = "";
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }
    return bestMove;
}

function triggerAiMove() {
    aiPending = true;
    aiTimeoutId = window.setTimeout(() => {
        aiPending = false;
        aiTimeoutId = null;
        if (gameOver || mode !== "ai" || currentPlayer !== "O") return;
        const move = getBestAiMove();
        if (move !== -1) {
            applyMove(move, "O");
        }
    }, 260);
}

function startNewRound() {
    if (aiTimeoutId !== null) {
        window.clearTimeout(aiTimeoutId);
        aiTimeoutId = null;
    }
    aiPending = false;
    board = Array(9).fill("");
    currentPlayer = "X";
    gameOver = false;

    cells.forEach((cell, idx) => {
        const row = Math.floor(idx / 3) + 1;
        const col = (idx % 3) + 1;
        cell.textContent = "";
        cell.disabled = false;
        cell.className = "cell";
        cell.setAttribute("aria-label", `Row ${row}, Column ${col}`);
    });

    setStatus("Player X's turn", "", "x");
    updateTurnIndicators();
}

function resetScores() {
    scores.X = 0;
    scores.O = 0;
    scores.draw = 0;
    updateScoreboard();
}

function setMode(nextMode) {
    if (mode === nextMode) return;
    mode = nextMode;
    modeButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.mode === mode);
    });
    labelO.innerHTML =
        mode === "ai"
            ? 'AI <strong class="mark-o">O</strong>'
            : 'Player <strong class="mark-o">O</strong>';
    resetScores();
    startNewRound();
}

boardEl.addEventListener("click", (event) => {
    const cell = event.target.closest(".cell");
    if (!cell || gameOver || aiPending) return;
    if (mode === "ai" && currentPlayer === "O") return;

    const index = Number(cell.dataset.index);
    const moved = applyMove(index, currentPlayer);
    if (moved && !gameOver && mode === "ai" && currentPlayer === "O") {
        triggerAiMove();
    }
});

newRoundBtn.addEventListener("click", startNewRound);

resetScoresBtn.addEventListener("click", () => {
    resetScores();
    startNewRound();
});

modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        setMode(btn.dataset.mode);
    });
});

startNewRound();
