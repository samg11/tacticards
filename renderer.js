// State management
let currentScreen = 'home';
let allSets = [];
let currentSet = null;
let editingSet = null;

// Learn mode state
let learnState = {
    cards: [],
    currentIndex: 0,
    roundNumber: 1,
    cardsInRound: [],
    masteredCards: new Set(),
    cardStats: new Map(), // tracks performance per card
    settings: {
        answerWithTerms: false
    },
    currentQuestion: null,
    correctCount: 0,
    incorrectCount: 0
};

// Review mode state
let reviewState = {
    cards: [],
    currentIndex: 0,
    isFlipped: false
};

// DOM Elements - Home
const homeScreen = document.getElementById('home-screen');
const editScreen = document.getElementById('edit-screen');
const learnScreen = document.getElementById('learn-screen');
const createSetBtn = document.getElementById('create-set-btn');
const backToHomeBtn = document.getElementById('back-to-home');
const backFromLearnBtn = document.getElementById('back-from-learn');
const setsList = document.getElementById('sets-list');

// DOM Elements - Edit
const setTitleInput = document.getElementById('set-title');
const cardsList = document.getElementById('cards-list');
const addCardBtn = document.getElementById('add-card-btn');
const saveSetBtn = document.getElementById('save-set-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

// DOM Elements - Learn
const learnSetTitle = document.getElementById('learn-set-title');
const learnSettingsBtn = document.getElementById('learn-settings-btn');
const learnSettingsModal = document.getElementById('learn-settings-modal');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const roundNumber = document.getElementById('round-number');
const cardsRemaining = document.getElementById('cards-remaining');
const progressFill = document.getElementById('progress-fill');
const questionContainer = document.getElementById('question-container');
const completionScreen = document.getElementById('completion-screen');
const questionTypeBadge = document.getElementById('question-type-badge');
const questionPrompt = document.getElementById('question-prompt');
const questionTerm = document.getElementById('question-term');
const mcOptions = document.getElementById('mc-options');
const tfOptions = document.getElementById('tf-options');
const writtenInput = document.getElementById('written-input');
const writtenAnswer = document.getElementById('written-answer');
const submitWrittenBtn = document.getElementById('submit-written-btn');
const feedbackContainer = document.getElementById('feedback-container');
const feedbackMessage = document.getElementById('feedback-message');
const correctAnswerDisplay = document.getElementById('correct-answer-display');
const continueBtn = document.getElementById('continue-btn');
const completionTitle = document.getElementById('completion-title');
const completionMessage = document.getElementById('completion-message');
const roundAccuracy = document.getElementById('round-accuracy');
const cardsMastered = document.getElementById('cards-mastered');
const totalRounds = document.getElementById('total-rounds');
const nextRoundBtn = document.getElementById('next-round-btn');
const finishLearnBtn = document.getElementById('finish-learn-btn');

// DOM Elements - Review
const reviewScreen = document.getElementById('review-screen');
const backFromReviewBtn = document.getElementById('back-from-review');
const reviewSetTitle = document.getElementById('review-set-title');
const reviewCurrent = document.getElementById('review-current');
const reviewTotal = document.getElementById('review-total');
const flashcardReview = document.getElementById('flashcard-review');
const flashcardInnerReview = document.getElementById('flashcard-inner-review');
const reviewTerm = document.getElementById('review-term');
const reviewDefinition = document.getElementById('review-definition');
const prevReviewBtn = document.getElementById('prev-review-btn');
const nextReviewBtn = document.getElementById('next-review-btn');
const shuffleReviewBtn = document.getElementById('shuffle-review-btn');

// Initialize app
async function init() {
    await loadSets();
    attachEventListeners();
    loadLearnSettings();
}

// Load all flashcard sets
async function loadSets() {
    allSets = await window.electronAPI.loadSets();
    renderSets();
}

// Render sets list
function renderSets() {
    if (allSets.length === 0) {
        setsList.innerHTML = `
            <div class="empty-state">
                <h3>No Flashcard Sets Yet</h3>
                <p>Create your first set to get started!</p>
            </div>
        `;
        return;
    }
    
    setsList.innerHTML = allSets.map(set => `
        <div class="set-card" data-filename="${set.filename}">
            <h3>${set.title}</h3>
            <p>${set.cardCount} card${set.cardCount !== 1 ? 's' : ''}</p>
            <div class="set-card-actions">
                <button class="btn btn-primary learn-btn" onclick="event.stopPropagation(); startLearning('${set.filename}')">
                    Learn
                </button>
                <button class="btn btn-secondary review-btn" onclick="event.stopPropagation(); reviewSet('${set.filename}')">
                    Review
                </button>
                <button class="btn btn-secondary edit-btn" onclick="event.stopPropagation(); editSet('${set.filename}')">
                    Edit
                </button>
                <button class="btn btn-danger delete-btn" onclick="event.stopPropagation(); deleteSet('${set.filename}')">
                    Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Switch screens
function switchScreen(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    document.getElementById(`${screenName}-screen`).classList.add('active');
    currentScreen = screenName;
}

// ========== EDIT SET FUNCTIONS ==========

function createNewSet() {
    editingSet = null;
    setTitleInput.value = '';
    document.getElementById('edit-screen-title').textContent = 'Create New Set';
    cardsList.innerHTML = '';
    addCardToEditor();
    addCardToEditor();
    switchScreen('edit');
}

function editSet(filename) {
    const set = allSets.find(s => s.filename === filename);
    if (!set) return;
    
    editingSet = set;
    setTitleInput.value = set.title;
    document.getElementById('edit-screen-title').textContent = 'Edit Set';
    
    cardsList.innerHTML = '';
    set.cards.forEach(card => {
        addCardToEditor(card.term, card.definition);
    });
    
    switchScreen('edit');
}

function addCardToEditor(term = '', definition = '') {
    const cardIndex = cardsList.children.length;
    const cardElement = document.createElement('div');
    cardElement.className = 'card-edit-item';
    cardElement.innerHTML = `
        <div class="card-edit-header">
            <h4>Card ${cardIndex + 1}</h4>
            <button class="btn btn-danger btn-sm" onclick="removeCard(this)">Remove</button>
        </div>
        <div class="card-edit-fields">
            <div class="form-group">
                <label>Term</label>
                <input type="text" class="input card-term-input" placeholder="Enter term..." value="${term}">
            </div>
            <div class="form-group">
                <label>Definition</label>
                <textarea class="textarea card-definition-input" placeholder="Enter definition...">${definition}</textarea>
            </div>
        </div>
    `;
    
    cardsList.appendChild(cardElement);
    updateCardNumbers();
}

function removeCard(button) {
    const cardItem = button.closest('.card-edit-item');
    cardItem.remove();
    updateCardNumbers();
}

function updateCardNumbers() {
    const cards = cardsList.querySelectorAll('.card-edit-item');
    cards.forEach((card, index) => {
        card.querySelector('h4').textContent = `Card ${index + 1}`;
    });
}

async function saveSet() {
    const title = setTitleInput.value.trim();
    
    if (!title) {
        alert('Please enter a set title');
        return;
    }
    
    const cardElements = cardsList.querySelectorAll('.card-edit-item');
    const cards = [];
    
    cardElements.forEach(cardEl => {
        const term = cardEl.querySelector('.card-term-input').value.trim();
        const definition = cardEl.querySelector('.card-definition-input').value.trim();
        
        if (term && definition) {
            cards.push({ term, definition });
        }
    });
    
    if (cards.length === 0) {
        alert('Please add at least one card with both term and definition');
        return;
    }
    
    const result = await window.electronAPI.saveSet({
        title,
        cards,
        filename: editingSet ? editingSet.filename : null
    });
    
    if (result.success) {
        await loadSets();
        switchScreen('home');
    } else {
        alert('Error saving set: ' + result.error);
    }
}

async function deleteSet(filename) {
    if (!confirm('Are you sure you want to delete this set?')) {
        return;
    }
    
    const result = await window.electronAPI.deleteSet(filename);
    
    if (result.success) {
        await loadSets();
    } else {
        alert('Error deleting set: ' + result.error);
    }
}

// ========== LEARN MODE FUNCTIONS ==========

function startLearning(filename) {
    const set = allSets.find(s => s.filename === filename);
    if (!set) return;
    
    currentSet = set;
    
    // Initialize learn state
    learnState = {
        cards: [...set.cards],
        currentIndex: 0,
        roundNumber: 1,
        cardsInRound: [],
        masteredCards: new Set(),
        cardStats: new Map(),
        settings: { ...learnState.settings },
        currentQuestion: null,
        correctCount: 0,
        incorrectCount: 0
    };
    
    // Initialize card stats
    set.cards.forEach((card, index) => {
        learnState.cardStats.set(index, {
            attempts: 0,
            correct: 0,
            incorrect: 0,
            mastered: false,
            completedWritten: false,
            masteryProgress: 0
        });
    });
    
    learnSetTitle.textContent = set.title;
    switchScreen('learn');
    startNewRound();
}

function startNewRound() {
    // Determine which cards to include in this round
    const unmastered = [];
    learnState.cards.forEach((card, index) => {
        const stats = learnState.cardStats.get(index);
        if (!stats.mastered) {
            unmastered.push(index);
        }
    });
    
    if (unmastered.length === 0) {
        // All cards mastered!
        showCompletionScreen(true);
        return;
    }
    
    // Prioritize cards that were answered incorrectly (spaced repetition)
    const priorityCards = unmastered.filter(index => {
        const stats = learnState.cardStats.get(index);
        return stats.incorrect > stats.correct;
    });
    
    // Build round with priority cards and fill with others
    learnState.cardsInRound = [...priorityCards];
    const remaining = unmastered.filter(i => !priorityCards.includes(i));
    learnState.cardsInRound.push(...remaining);
    
    // Shuffle
    shuffleArray(learnState.cardsInRound);
    
    learnState.currentIndex = 0;
    learnState.correctCount = 0;
    learnState.incorrectCount = 0;
    
    roundNumber.textContent = `Round ${learnState.roundNumber}`;
    updateRoundProgress();
    
    questionContainer.style.display = 'block';
    completionScreen.style.display = 'none';
    
    showNextQuestion();
}

function showNextQuestion() {
    if (learnState.currentIndex >= learnState.cardsInRound.length) {
        endRound();
        return;
    }
    
    const cardIndex = learnState.cardsInRound[learnState.currentIndex];
    const card = learnState.cards[cardIndex];
    const stats = learnState.cardStats.get(cardIndex);
    
    // Determine question type based on difficulty progression
    let questionType;
    
    // Adaptive difficulty: start with multiple choice, progress to written
    if (stats.attempts === 0 || stats.correct < 1) {
        // First time or struggling: multiple choice
        questionType = 'multiple-choice';
    } else if (!stats.completedWritten) {
        // Has correct answer but needs written completion
        questionType = 'written';
    } else if (stats.correct >= 1 && stats.completedWritten) {
        // Already mastered but in round for some reason, use written
        questionType = 'written';
    } else {
        // Mix it up
        questionType = Math.random() < 0.5 ? 'multiple-choice' : 'written';
    }
    
    learnState.currentQuestion = {
        cardIndex,
        card,
        questionType,
        answered: false
    };
    
    renderQuestion();
    updateRoundProgress();
    updateMasteryIndicator();
}

function renderQuestion() {
    const { card, questionType } = learnState.currentQuestion;
    const answerWithTerms = learnState.settings.answerWithTerms;
    
    // Hide all input types
    mcOptions.style.display = 'none';
    tfOptions.style.display = 'none';
    writtenInput.style.display = 'none';
    feedbackContainer.style.display = 'none';
    
    const prompt = answerWithTerms ? card.definition : card.term;
    const answer = answerWithTerms ? card.term : card.definition;
    
    switch (questionType) {
        case 'multiple-choice':
            renderMultipleChoice(prompt, answer);
            break;
        case 'written':
            renderWritten(prompt, answer);
            break;
    }
}

function renderMultipleChoice(prompt, correctAnswer) {
    questionTypeBadge.textContent = 'Multiple Choice';
    questionPrompt.innerHTML = `What is the ${learnState.settings.answerWithTerms ? 'term' : 'definition'} of<br><strong>${prompt}</strong>?`;
    
    // Generate options
    const options = [correctAnswer];
    const usedIndices = new Set([learnState.currentQuestion.cardIndex]);
    
    // Add 3 wrong answers
    while (options.length < 4 && options.length < learnState.cards.length) {
        const randomIndex = Math.floor(Math.random() * learnState.cards.length);
        if (!usedIndices.has(randomIndex)) {
            usedIndices.add(randomIndex);
            const randomCard = learnState.cards[randomIndex];
            const wrongAnswer = learnState.settings.answerWithTerms ? randomCard.term : randomCard.definition;
            options.push(wrongAnswer);
        }
    }
    
    shuffleArray(options);
    
    mcOptions.innerHTML = options.map((option, index) => 
        `<div class="mc-option" data-answer="${option}" onclick="selectMCOption(this)">${option}</div>`
    ).join('');
    
    mcOptions.style.display = 'flex';
}

function renderWritten(prompt, correctAnswer) {
    questionTypeBadge.textContent = 'Written Answer';
    questionPrompt.innerHTML = `What is the ${learnState.settings.answerWithTerms ? 'term' : 'definition'} of<br><strong>${prompt}</strong>?`;
    
    writtenAnswer.value = '';
    writtenInput.style.display = 'flex';
    writtenAnswer.focus();
}

function selectMCOption(element) {
    if (learnState.currentQuestion.answered) return;
    
    const selectedAnswer = element.getAttribute('data-answer');
    const correctAnswer = learnState.settings.answerWithTerms ? 
        learnState.currentQuestion.card.term : learnState.currentQuestion.card.definition;
    
    learnState.currentQuestion.answered = true;
    
    // Disable all options
    document.querySelectorAll('.mc-option').forEach(opt => {
        opt.classList.add('disabled');
        opt.onclick = null;
    });
    
    const isCorrect = selectedAnswer === correctAnswer;
    
    // Highlight selected and correct answers
    document.querySelectorAll('.mc-option').forEach(opt => {
        if (opt.getAttribute('data-answer') === correctAnswer) {
            opt.classList.add('correct');
        }
        if (opt.getAttribute('data-answer') === selectedAnswer && !isCorrect) {
            opt.classList.add('incorrect');
        }
    });
    
    showFeedback(isCorrect, correctAnswer);
}

function submitWrittenAnswer() {
    if (learnState.currentQuestion.answered) return;
    
    const userAnswer = writtenAnswer.value.trim().toLowerCase();
    const correctAnswer = (learnState.settings.answerWithTerms ? 
        learnState.currentQuestion.card.term : learnState.currentQuestion.card.definition).toLowerCase();
    
    learnState.currentQuestion.answered = true;
    
    // Check for correctness (allow minor typos)
    const isCorrect = isAnswerCorrect(userAnswer, correctAnswer);
    
    showFeedback(isCorrect, learnState.settings.answerWithTerms ? 
        learnState.currentQuestion.card.term : learnState.currentQuestion.card.definition);
}

function isAnswerCorrect(userAnswer, correctAnswer) {
    // Exact match
    if (userAnswer === correctAnswer) return true;
    
    // Allow minor typos (Levenshtein distance)
    const distance = levenshteinDistance(userAnswer, correctAnswer);
    const threshold = Math.max(1, Math.floor(correctAnswer.length * 0.15)); // 15% tolerance
    
    return distance <= threshold;
}

function levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[str2.length][str1.length];
}

function showFeedback(isCorrect, correctAnswer) {
    const stats = learnState.cardStats.get(learnState.currentQuestion.cardIndex);
    stats.attempts++;
    
    // Track if this was a written question
    if (learnState.currentQuestion.questionType === 'written' && isCorrect) {
        stats.completedWritten = true;
    }
    
    if (isCorrect) {
        stats.correct++;
        learnState.correctCount++;
        feedbackContainer.className = 'feedback-container correct';
        feedbackMessage.textContent = '✓ Correct!';
        correctAnswerDisplay.textContent = '';
        
        // Calculate mastery progress
        const hasWritten = stats.completedWritten;
        const correctCount = stats.correct;
        
        // Mastery requirements: 1+ correct AND at least 1 written answer
        if (correctCount >= 1 && hasWritten) {
            stats.mastered = true;
            stats.masteryProgress = 100;
            learnState.masteredCards.add(learnState.currentQuestion.cardIndex);
            feedbackMessage.textContent = '✓ Correct! Card Mastered!';
        } else {
            // Calculate progress: 50% for correct answers, 50% for written completion
            const correctProgress = Math.min(correctCount / 1, 1) * 50;
            const writtenProgress = hasWritten ? 50 : 0;
            stats.masteryProgress = correctProgress + writtenProgress;
        }
    } else {
        stats.incorrect++;
        learnState.incorrectCount++;
        feedbackContainer.className = 'feedback-container incorrect';
        feedbackMessage.textContent = '✗ Incorrect';
        
        const prompt = learnState.settings.answerWithTerms ? 
            learnState.currentQuestion.card.definition : learnState.currentQuestion.card.term;
        correctAnswerDisplay.innerHTML = `<strong>${prompt}</strong><br>Correct answer: ${correctAnswer}`;
    }
    
    feedbackContainer.style.display = 'block';
    updateMasteryIndicator();
}

function continueToNext() {
    learnState.currentIndex++;
    showNextQuestion();
}

function endRound() {
    const accuracy = learnState.cardsInRound.length > 0 ? 
        Math.round((learnState.correctCount / learnState.cardsInRound.length) * 100) : 0;
    
    showCompletionScreen(false, accuracy);
}

function showCompletionScreen(allMastered, accuracy = 100) {
    questionContainer.style.display = 'none';
    completionScreen.style.display = 'block';
    
    if (allMastered) {
        completionTitle.textContent = '🎉 All Cards Mastered!';
        completionMessage.textContent = 'Congratulations! You\'ve mastered all the cards in this set.';
        nextRoundBtn.style.display = 'none';
        finishLearnBtn.textContent = 'Finish';
    } else {
        completionTitle.textContent = `Round ${learnState.roundNumber} Complete!`;
        const remaining = learnState.cards.length - learnState.masteredCards.size;
        completionMessage.textContent = `You have ${remaining} card${remaining !== 1 ? 's' : ''} left to master. Keep going!`;
        nextRoundBtn.style.display = 'inline-block';
        finishLearnBtn.textContent = 'Finish Early';
    }
    
    roundAccuracy.textContent = accuracy + '%';
    cardsMastered.textContent = learnState.masteredCards.size;
    totalRounds.textContent = learnState.roundNumber;
}

function nextRound() {
    learnState.roundNumber++;
    startNewRound();
}

function finishLearn() {
    switchScreen('home');
}

function updateRoundProgress() {
    const total = learnState.cardsInRound.length;
    const current = learnState.currentIndex;
    const remaining = total - current;
    
    cardsRemaining.textContent = `${remaining} card${remaining !== 1 ? 's' : ''} remaining`;
    
    const progress = total > 0 ? (current / total) * 100 : 0;
    progressFill.style.width = progress + '%';
}

function updateMasteryIndicator() {
    const stats = learnState.cardStats.get(learnState.currentQuestion.cardIndex);
    const masteryFill = document.getElementById('mastery-fill');
    const masteryPercent = document.getElementById('mastery-percent');
    
    masteryFill.style.width = stats.masteryProgress + '%';
    masteryPercent.textContent = Math.round(stats.masteryProgress) + '%';
    
    // Update color based on progress
    if (stats.masteryProgress >= 100) {
        masteryFill.style.background = '#10B981'; // Green
    } else if (stats.masteryProgress >= 50) {
        masteryFill.style.background = '#F59E0B'; // Yellow/Orange
    } else {
        masteryFill.style.background = '#EF4444'; // Red
    }
}

// ========== REVIEW MODE FUNCTIONS ==========

function reviewSet(filename) {
    const set = allSets.find(s => s.filename === filename);
    if (!set) return;
    
    reviewState.cards = [...set.cards];
    reviewState.currentIndex = 0;
    reviewState.isFlipped = false;
    
    reviewSetTitle.textContent = set.title;
    reviewTotal.textContent = reviewState.cards.length;
    
    switchScreen('review');
    showReviewCard(0);
}

function showReviewCard(index) {
    if (index < 0 || index >= reviewState.cards.length) return;
    
    reviewState.currentIndex = index;
    reviewState.isFlipped = false;
    
    const card = reviewState.cards[index];
    
    // Reset flip state
    flashcardReview.classList.remove('flipped');
    
    // Update content
    reviewTerm.textContent = card.term;
    reviewDefinition.textContent = card.definition;
    
    // Update navigation
    reviewCurrent.textContent = index + 1;
    prevReviewBtn.disabled = index === 0;
    nextReviewBtn.disabled = index === reviewState.cards.length - 1;
}

function flipReviewCard() {
    reviewState.isFlipped = !reviewState.isFlipped;
    flashcardReview.classList.toggle('flipped');
}

function previousReviewCard() {
    if (reviewState.currentIndex > 0) {
        showReviewCard(reviewState.currentIndex - 1);
    }
}

function nextReviewCard() {
    if (reviewState.currentIndex < reviewState.cards.length - 1) {
        showReviewCard(reviewState.currentIndex + 1);
    }
}

function shuffleReviewCards() {
    shuffleArray(reviewState.cards);
    reviewState.currentIndex = 0;
    showReviewCard(0);
}

// Learn settings
function openLearnSettings() {
    document.getElementById('setting-answer-with').checked = learnState.settings.answerWithTerms;
    
    learnSettingsModal.classList.add('active');
}

function closeLearnSettings() {
    learnSettingsModal.classList.remove('active');
}

function saveLearnSettings() {
    learnState.settings.answerWithTerms = document.getElementById('setting-answer-with').checked;
    
    // Save to localStorage
    localStorage.setItem('learnSettings', JSON.stringify(learnState.settings));
    
    closeLearnSettings();
}

function loadLearnSettings() {
    const saved = localStorage.getItem('learnSettings');
    if (saved) {
        learnState.settings = JSON.parse(saved);
    }
}

// Utility functions
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Keyboard navigation for written answers
writtenAnswer.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        submitWrittenAnswer();
    }
});

// Attach event listeners
function attachEventListeners() {
    createSetBtn.addEventListener('click', createNewSet);
    backToHomeBtn.addEventListener('click', () => switchScreen('home'));
    backFromLearnBtn.addEventListener('click', () => switchScreen('home'));
    backFromReviewBtn.addEventListener('click', () => switchScreen('home'));
    
    addCardBtn.addEventListener('click', () => addCardToEditor());
    saveSetBtn.addEventListener('click', saveSet);
    cancelEditBtn.addEventListener('click', () => switchScreen('home'));
    
    learnSettingsBtn.addEventListener('click', openLearnSettings);
    saveSettingsBtn.addEventListener('click', saveLearnSettings);
    closeSettingsBtn.addEventListener('click', closeLearnSettings);
    
    submitWrittenBtn.addEventListener('click', submitWrittenAnswer);
    continueBtn.addEventListener('click', continueToNext);
    nextRoundBtn.addEventListener('click', nextRound);
    finishLearnBtn.addEventListener('click', finishLearn);
    
    // Review mode listeners
    flashcardReview.addEventListener('click', flipReviewCard);
    prevReviewBtn.addEventListener('click', previousReviewCard);
    nextReviewBtn.addEventListener('click', nextReviewCard);
    shuffleReviewBtn.addEventListener('click', shuffleReviewCards);
    
    // Close modal on outside click
    learnSettingsModal.addEventListener('click', (e) => {
        if (e.target === learnSettingsModal) {
            closeLearnSettings();
        }
    });
}

// Make functions available globally
window.editSet = editSet;
window.deleteSet = deleteSet;
window.startLearning = startLearning;
window.reviewSet = reviewSet;
window.removeCard = removeCard;
window.selectMCOption = selectMCOption;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
