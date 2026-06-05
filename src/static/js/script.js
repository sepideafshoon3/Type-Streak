let words = [];
let currentIndex = 0;
let correct = 0;
let startTime;
let isStarted = false;
let timerInterval;
let timeLeft = 60;

const wordBox = document.getElementById('wordBox');
const inputBox = document.getElementById('inputBox');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const restartBtn = document.getElementById('restart');
const timeDisplay = document.getElementById('time');
const caret = document.getElementById('caret');


async function loadWords() {
  const response = await fetch('/get_words');
  words = await response.json();
  renderWords();
}

function renderWords() {
  wordBox.innerHTML = '';
  words.forEach((word, idx) => {
    const wordSpan = document.createElement('span');
    wordSpan.classList.add('word');

    for (let ch of word) {
      const charSpan = document.createElement('span');
      charSpan.textContent = ch;
      charSpan.classList.add('char');
      wordSpan.appendChild(charSpan);
    }

    if (idx === 0) {
      wordSpan.classList.add('active');
      wordSpan.addEventListener('click', () => {
        inputBox.focus();   
      });
    }

    wordBox.appendChild(wordSpan);
  });
}



inputBox.addEventListener('input', e => {
  if (!isStarted) {
    startTime = new Date();
    isStarted = true;
    startTimer();
  }

  const currentWord = words[currentIndex];
  const typed = e.target.value;
  const wordSpan = wordBox.querySelectorAll('.word')[currentIndex];
  const charSpans = wordSpan.querySelectorAll('.char');

  for (let i = 0; i < charSpans.length; i++) {
    const expected = currentWord[i];
    const typedChar = typed[i];

    if (typedChar == null) {
      charSpans[i].textContent = expected;  
      charSpans[i].classList.remove('correct', 'incorrect');
    } else {
      charSpans[i].textContent = typedChar;

      if (typedChar === expected) {
        charSpans[i].classList.add('correct');
        charSpans[i].classList.remove('incorrect');
      } else {
        charSpans[i].classList.add('incorrect');
        charSpans[i].classList.remove('correct');
      }
    }
  }

  if (typed.endsWith(' ')) {
    const trimmed = typed.trim();

    if (trimmed === currentWord) {
      correct++;
      wordSpan.classList.add('word-correct');
    } else {
      wordSpan.classList.add('word-incorrect');
    }

    nextWord();
  }
});


function startTimer() {
  timerInterval = setInterval(() => {
    timeLeft--;
    timeDisplay.textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      finishTest();
    }
  }, 1000);
}

function nextWord() {
  inputBox.value = '';
  const spans = wordBox.querySelectorAll('.word');
  spans[currentIndex].classList.remove('active');
  currentIndex++;

  if (currentIndex < words.length) {
    spans[currentIndex].classList.add('active');
  } else {
    finishTest();
  }
}

function finishTest() {
  clearInterval(timerInterval);
  inputBox.disabled = true;

  const elapsed = (new Date() - startTime) / 1000 / 60;
  const wpm = Math.round(correct / elapsed);
  const accuracy = Math.round((correct / (currentIndex || 1)) * 100);

  wpmDisplay.textContent = wpm;
  accuracyDisplay.textContent = Math.min(accuracy, 100);
}

restartBtn.addEventListener('click', () => {
  currentIndex = 0;
  correct = 0;
  isStarted = false;
  timeLeft = 60;
  clearInterval(timerInterval);
  inputBox.disabled = false;
  inputBox.value = '';
  wpmDisplay.textContent = '0';
  accuracyDisplay.textContent = '100';
  timeDisplay.textContent = timeLeft;
  loadWords();
});

loadWords();
