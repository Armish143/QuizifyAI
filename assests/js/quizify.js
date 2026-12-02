// QuizifyAI - loads multiple-choice questions from the Open Trivia Database
let questions = [];
let currentIndex = 0;
let score = 0;

const quizForm = document.getElementById("quiz-config-form");
const quizContainer = document.getElementById("quiz-container");

// Category ids used by Open Trivia DB
const categoryMap = {
  "general knowledge": 9,
  "books": 10,
  "film": 11,
  "music": 12,
  "science": 17,
  "computers": 18,
  "mathematics": 19,
  "sports": 21,
  "geography": 22,
  "history": 23,
  "politics": 24,
};

// Open Trivia DB sends HTML entities (for example &#039;), so decode them to plain text
function decodeHtml(html) {
  const el = document.createElement("textarea");
  el.innerHTML = html;
  return el.value;
}

async function fetchQuestions(topic, count, difficulty) {
  try {
    const categoryId = categoryMap[topic.toLowerCase().trim()] || 9;
    const url =
      "https://opentdb.com/api.php?amount=" + count +
      "&category=" + categoryId +
      "&difficulty=" + difficulty +
      "&type=multiple";

    const res = await fetch(url);
    const data = await res.json();

    questions = (data.results || []).map((q) => {
      const correct = decodeHtml(q.correct_answer);
      const answers = [...q.incorrect_answers.map(decodeHtml), correct].sort(() => Math.random() - 0.5);
      return { question: decodeHtml(q.question), correct, answers };
    });
    currentIndex = 0;
    score = 0;

    if (questions.length > 0) {
      showQuestion();
    } else {
      quizContainer.innerHTML = '<p class="text-danger">No questions found for this choice. Try another topic or fewer questions.</p>';
    }
  } catch (error) {
    console.error("Error:", error);
    quizContainer.innerHTML = '<p class="text-danger">Something went wrong. Try again in a moment.</p>';
  }
}

function showQuestion() {
  const q = questions[currentIndex];
  if (!q) return;

  quizContainer.innerHTML = "";
  const card = document.createElement("div");
  card.className = "card p-3";

  const title = document.createElement("h5");
  title.textContent = "Q" + (currentIndex + 1) + " of " + questions.length + ": " + q.question;
  card.appendChild(title);

  const list = document.createElement("ul");
  list.className = "list-group mt-3";
  q.answers.forEach((answer) => {
    const item = document.createElement("li");
    item.className = "list-group-item option";
    item.style.cursor = "pointer";
    item.textContent = answer;
    item.addEventListener("click", () => checkAnswer(answer));
    list.appendChild(item);
  });
  card.appendChild(list);
  quizContainer.appendChild(card);
}

function checkAnswer(selected) {
  if (selected === questions[currentIndex].correct) score++;
  currentIndex++;
  if (currentIndex < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  quizContainer.innerHTML =
    '<div class="card p-4 text-center">' +
    "<h3>Quiz Completed</h3>" +
    "<p>Your Score: " + score + " / " + questions.length + "</p>" +
    '<button class="btn btn-primary" id="try-again">Try Again</button>' +
    "</div>";
  document.getElementById("try-again").addEventListener("click", restartQuiz);
}

function restartQuiz() {
  quizContainer.innerHTML = "";
  quizForm.reset();
}

quizForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const topic = document.getElementById("topic").value;
  const count = document.getElementById("count").value;
  const difficulty = document.getElementById("difficulty").value;
  if (topic) {
    fetchQuestions(topic, count, difficulty);
  }
});
