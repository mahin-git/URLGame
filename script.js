let score = 0;
let selectedItem = null;

const guessModal = document.getElementById("guessModal");
const resultModal = document.getElementById("resultModal");
const levelSelect = document.getElementById("level");

levelSelect.addEventListener("change", () => {
    selectedItem = null;
    filterURLsByLevel();
});


// Attach click handlers for visible URL items
function attachClickHandlers() {
    const items = document.querySelectorAll(".url-item");
    items.forEach(item => {
        item.onclick = () => {
            if (item.classList.contains("answered")) return; // prevent re-answer
            selectedItem = item;
            guessModal.style.display = "flex"; // modern center modal
        };
    });
}

// Handle user guess
function makeGuess(guess) {
    if (!selectedItem) return;
    guessModal.style.display = "none";

    const correctAnswer = selectedItem.dataset.status;
    const urlKey = selectedItem.dataset.url;

    // Prevent double-answer
    if (localStorage.getItem("answered_" + urlKey)) return;

    // Mark as answered
    selectedItem.classList.add("answered");

    // Apply correct/wrong style & update score
    if (guess === correctAnswer) {
        score++;
        document.getElementById("score").innerText = score;
        selectedItem.classList.add("correct");
    } else {
        selectedItem.classList.add("wrong");
    }

    // Save answered URL and score
    localStorage.setItem("answered_" + urlKey, JSON.stringify({ correct: guess === correctAnswer }));
    localStorage.setItem("score", score);

    showResult();
    checkGameEnd();
}

// Show result modal
function showResult() {
    if (!selectedItem) return;

    const url = selectedItem.dataset.url;
    const status = selectedItem.dataset.status;
    const type = selectedItem.dataset.type;
    const reason = selectedItem.dataset.reason;
    const highlight = selectedItem.dataset.highlight;
    const highlightReason = selectedItem.dataset.highlightReason ;
    const learn = selectedItem.dataset.learn;

    // Title
    document.getElementById("resultTitle").innerText =
        status === "safe" ? "✅ SAFE URL" : "❌ UNSAFE URL";

    // Highlight unsafe part in URL
    let display = url;
    if (highlight && highlight.trim() !== "") {
        const escaped = highlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
        display = url.replace(
            new RegExp(escaped, "g"),
            `<span class="highlight">${highlight}</span>`
        );
    }

    // ✅ CORRECT explanation logic
    let explanation = "";
    if (highlightReason && highlightReason.trim() !== "") {
        explanation = highlightReason;   // ← THIS is what you want children to read
    } else if (status === "unsafe") {
        explanation = "This URL is unsafe because: " + reason;
    }

    // Fill modal
    document.getElementById("urlDisplay").innerHTML = display;
    document.getElementById("urlType").innerText = type;
    document.getElementById("urlReason").innerText = reason;
    document.getElementById("urlExplain").innerHTML = explanation;

    // Learn more
    const learnMore = document.getElementById("learnMore");
    if (learn && learn.trim() !== "") {
        learnMore.style.display = "inline-block";
        learnMore.href = learn;
    } else {
        learnMore.style.display = "none";
    }

    resultModal.style.display = "flex";
}



// Close result modal
function closeResult() {
    resultModal.style.display = "none";
}

// Close modals on clicking outside
window.onclick = e => {
    if (e.target === guessModal) guessModal.style.display = "none";
    if (e.target === resultModal) resultModal.style.display = "none";
};

// Filter URLs by level
function filterURLsByLevel() {
    const selectedLevel = levelSelect.value;
    const items = document.querySelectorAll(".url-item");
    items.forEach(item => {
        item.style.display = item.dataset.level === selectedLevel ? "block" : "none";
    });
    attachClickHandlers();
}

// Load saved score and answered URLs
function loadSavedState() {
    const savedScore = localStorage.getItem("score");
    if (savedScore) {
        score = parseInt(savedScore);
        document.getElementById("score").innerText = score;
    }

    const items = document.querySelectorAll(".url-item");
    items.forEach(item => {
        const urlKey = item.dataset.url;
        const data = localStorage.getItem("answered_" + urlKey);
        if (data) {
            const parsed = JSON.parse(data);
            item.classList.add("answered");
            if (parsed.correct) item.classList.add("correct");
            else item.classList.add("wrong");
        }
    });
}

// Leaderboard functions
function saveScoreToLeaderboard() {
    let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
    let playerName = prompt("Enter your name for the leaderboard:") || "Anonymous";

    leaderboard.push({ name: playerName, score: score });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 3);

    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
    displayLeaderboard();
}

function displayLeaderboard() {
    const leaderboardList = document.getElementById("leaderboardList");
    const leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
    leaderboardList.innerHTML = "";
    leaderboard.forEach(entry => {
        const li = document.createElement("li");
        li.innerText = `${entry.name} - ${entry.score} pts`;
        leaderboardList.appendChild(li);
    });
}

// Check if game ended
function checkGameEnd() {
    const remaining = document.querySelectorAll(".url-item:not(.answered)");
    if (remaining.length === 0) {
        alert("Game Over! Check the leaderboard 🏆");
        saveScoreToLeaderboard();
    }
}

// Reset game
document.getElementById("resetGame")?.addEventListener("click", () => {
    localStorage.clear();
    location.reload();
});

// Initial load
window.addEventListener("DOMContentLoaded", () => {
    filterURLsByLevel();
    guessModal.style.display = "none";
    resultModal.style.display = "none";
    loadSavedState();
    displayLeaderboard();
});
