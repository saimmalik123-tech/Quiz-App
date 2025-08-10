const startBtn = document.querySelector('.btn-start');
const modal = document.querySelector('.modal');
const stratQuiz = document.querySelector('#startQuiz');
const amountQuiz = document.querySelector('#amount');
const mainCon = document.querySelector('.mainCon');
const select = document.querySelector('#category-select');

let currentQuestionIndex = 0;
let questions = [];
let score = 0;

startBtn.addEventListener('click', () => {
    modal.classList.add('active');
});

stratQuiz.addEventListener('click', () => {
    let amountVal = amountQuiz.value.trim();
    let selectVal = select.value;

    if (!amountVal || amountVal <= 0) {
        alert('Enter Valid Number');
    } else {
        modal.classList.remove('active');
        mainCon.classList.add('active');
        score = 0;
        currentQuestionIndex = 0;
        fetchData(amountVal, selectVal);
    }
});

async function fetchData(amount, category) {
    try {
        const res = await fetch(`https://opentdb.com/api.php?amount=${amount}&category=${category}&type=multiple`);
        const data = await res.json();
        if (data.response_code !== 0) {
            alert('No questions available for this selection.');
            return;
        }
        questions = data.results;
        showQuestion();
    } catch (error) {
        alert('Server Error');
        console.error(error);
    }
}

function showQuestion() {
    if (currentQuestionIndex >= questions.length) {
        showResult();
        return;
    }
    const question = questions[currentQuestionIndex];
    const questionText = decodeHTML(question.question);

    const answers = [...question.incorrect_answers];
    answers.push(question.correct_answer);
    shuffleArray(answers);

    let answersHTML = '';
    answers.forEach((answer, i) => {
        const answerId = `answer${i}`;
        answersHTML += `
            <input type="radio" id="${answerId}" name="answer" value="${decodeHTML(answer)}" />
            <label for="${answerId}">${decodeHTML(answer)}</label>
        `;
    });

    mainCon.innerHTML = `
        <div class="question-block">
            <h2>Question ${currentQuestionIndex + 1} of ${questions.length}</h2>
            <h3>${questionText}</h3>
            <div class="answers">${answersHTML}</div>
            <button id="submitAnswerBtn" disabled>Submit</button>
        </div>
    `;

    const radios = document.querySelectorAll('input[name="answer"]');
    const submitBtn = document.getElementById('submitAnswerBtn');

    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            submitBtn.disabled = false;
        });
    });

    submitBtn.addEventListener('click', () => {
        const selected = document.querySelector('input[name="answer"]:checked');
        if (!selected) return;

        const correctAnswer = decodeHTML(question.correct_answer);
        const labels = document.querySelectorAll('.answers label');

        const radios = document.querySelectorAll('input[name="answer"]');
        radios.forEach(radio => radio.disabled = true);
        submitBtn.disabled = true;

        labels.forEach(label => {
            if (label.textContent === correctAnswer) {
                label.classList.add('correct');
            }
        });

        if (selected.value !== correctAnswer) {
            const selectedLabel = document.querySelector(`label[for="${selected.id}"]`);
            selectedLabel.classList.add('wrong');
        } else {
            score++;
        }

        setTimeout(() => {
            currentQuestionIndex++;
            showQuestion();
        }, 2000);
    });
}

function showResult() {
    mainCon.innerHTML = `
        <div class="result-block">
            <h2>Quiz Completed!</h2>
            <p>Your score: ${score} / ${questions.length}</p>
            <button id="restartBtn">Restart Quiz</button>
        </div>
    `;

    const restartBtn = document.getElementById('restartBtn');
    restartBtn.addEventListener('click', () => {
        mainCon.classList.remove('active');
        modal.classList.add('active');
    });
}

function decodeHTML(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}
