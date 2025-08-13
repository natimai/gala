/**
 * Quiz Game Manager - Modern ES6+ Implementation
 * Professional UX/UI Game Engine for Educational Quiz
 */

class QuizGameManager {
    constructor() {
        this.gameState = {
            currentMode: null,
            currentQuestions: [],
            currentQuestionIndex: 0,
            selectedAnswer: null,
            correctAnswers: 0,
            isGameActive: false
        };

        this.ui = this.initializeUIElements();
        this.init();
    }

    initializeUIElements() {
        return {
            welcomeScreen: document.getElementById('welcomeScreen'),
            gameInterface: document.getElementById('gameInterface'),
            gameResults: document.getElementById('gameResults'),
            loading: document.getElementById('loading'),
            explanationModal: document.getElementById('explanationModal'),
            
            currentQuestion: document.getElementById('currentQuestion'),
            totalGameQuestions: document.getElementById('totalGameQuestions'),
            currentScore: document.getElementById('currentScore'),
            progressBar: document.getElementById('progressBar'),
            questionBadge: document.getElementById('questionBadge'),
            questionText: document.getElementById('questionText'),
            answerOptions: document.getElementById('answerOptions'),
            submitBtn: document.getElementById('submitBtn'),
            
            modalIcon: document.getElementById('modalIcon'),
            modalTitle: document.getElementById('modalTitle'),
            modalResult: document.getElementById('modalResult'),
            explanationText: document.getElementById('explanationText'),
            
            resultsIcon: document.getElementById('resultsIcon'),
            finalScore: document.getElementById('finalScore'),
            correctAnswersResult: document.getElementById('correctAnswers'),
            incorrectAnswers: document.getElementById('incorrectAnswers'),
            totalAnswered: document.getElementById('totalAnswered')
        };
    }

    init() {
        this.updateStatistics();
        this.setupEventListeners();
        this.showWelcomeScreen();
        
        if (typeof questions !== 'undefined') {
            console.log(`✅ Loaded ${questions.length} questions successfully`);
        } else {
            console.error('❌ Questions not loaded');
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameState.isGameActive) return;

            switch(e.key) {
                case '1':
                case '2':
                case '3':
                case '4':
                    const optionIndex = parseInt(e.key) - 1;
                    this.selectAnswer(optionIndex);
                    break;
                case 'Enter':
                    if (!this.ui.submitBtn.disabled) {
                        this.submitAnswer();
                    }
                    break;
                case 'Escape':
                    this.exitGame();
                    break;
            }
        });

        window.addEventListener('beforeunload', (e) => {
            if (this.gameState.isGameActive) {
                e.preventDefault();
                e.returnValue = 'האם אתה בטוח שברצונך לעזוב? המשחק יאבד.';
            }
        });
    }

    updateStatistics() {
        if (typeof questions === 'undefined') return;

        const totalQuestions = questions.length;
        const examQuestions = questions.filter(q => q.category === 'exam').length;

        const totalQuestionsEl = document.getElementById('totalQuestions');
        const examQuestionsEl = document.getElementById('examQuestions');

        if (totalQuestionsEl) totalQuestionsEl.textContent = totalQuestions;
        if (examQuestionsEl) examQuestionsEl.textContent = examQuestions;
    }

    showWelcomeScreen() {
        this.hideAllScreens();
        this.ui.welcomeScreen.style.display = 'block';
        this.gameState.isGameActive = false;
    }

    hideAllScreens() {
        [this.ui.welcomeScreen, this.ui.gameInterface, this.ui.gameResults, this.ui.loading].forEach(screen => {
            if (screen) screen.style.display = 'none';
        });
    }

    async startGame(mode) {
        console.log(`🎮 Starting game in ${mode} mode`);
        
        this.showLoading();
        await this.delay(800);
        
        this.gameState.currentMode = mode;
        this.gameState.currentQuestions = this.getQuestionsByMode(mode);
        this.gameState.currentQuestionIndex = 0;
        this.gameState.correctAnswers = 0;
        this.gameState.selectedAnswer = null;
        this.gameState.isGameActive = true;

        if (this.gameState.currentQuestions.length === 0) {
            this.showError('לא נמצאו שאלות עבור מוד זה');
            return;
        }

        this.shuffleArray(this.gameState.currentQuestions);
        this.showGameInterface();
        this.loadQuestion();
    }

    getQuestionsByMode(mode) {
        if (typeof questions === 'undefined') return [];

        switch(mode) {
            case 'all':
                return [...questions];
            case 'quick':
                return this.getQuickModeQuestions();
            case 'exam':
                return questions.filter(q => q.category === 'exam');
            default:
                return questions.filter(q => q.category === mode);
        }
    }

    getQuickModeQuestions() {
        if (typeof questions === 'undefined') return [];

        const examQuestions = questions.filter(q => q.category === 'exam');
        const nonExamQuestions = questions.filter(q => q.category !== 'exam');
        
        if (examQuestions.length === 0 || nonExamQuestions.length === 0) {
            const shuffled = this.shuffleArray([...questions]);
            return shuffled.slice(0, Math.min(10, shuffled.length));
        }

        const selectedExam = examQuestions[Math.floor(Math.random() * examQuestions.length)];
        const shuffledNonExam = this.shuffleArray([...nonExamQuestions]);
        const selectedOthers = shuffledNonExam.slice(0, 9);
        
        return this.shuffleArray([selectedExam, ...selectedOthers]);
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    showLoading() {
        this.hideAllScreens();
        this.ui.loading.style.display = 'flex';
    }

    showGameInterface() {
        this.hideAllScreens();
        this.ui.gameInterface.style.display = 'block';
        this.updateGameProgress();
    }

    updateGameProgress() {
        const current = this.gameState.currentQuestionIndex + 1;
        const total = this.gameState.currentQuestions.length;
        const progress = (current / total) * 100;
        const score = Math.round((this.gameState.correctAnswers / Math.max(current - 1, 1)) * 100) || 0;

        this.ui.currentQuestion.textContent = current;
        this.ui.totalGameQuestions.textContent = total;
        this.ui.currentScore.textContent = `${score}%`;
        this.ui.progressBar.style.width = `${progress}%`;
    }

    loadQuestion() {
        if (this.gameState.currentQuestionIndex >= this.gameState.currentQuestions.length) {
            this.endGame();
            return;
        }

        const question = this.gameState.currentQuestions[this.gameState.currentQuestionIndex];
        
        this.gameState.selectedAnswer = null;
        this.ui.submitBtn.disabled = true;

        if (question.category === 'exam') {
            this.ui.questionBadge.style.display = 'block';
        } else {
            this.ui.questionBadge.style.display = 'none';
        }

        this.ui.questionText.textContent = question.question;
        this.loadAnswerOptions(question.options);
        this.updateGameProgress();

        console.log(`📝 Loaded question ${this.gameState.currentQuestionIndex + 1}`);
    }

    loadAnswerOptions(options) {
        this.ui.answerOptions.innerHTML = '';
        
        options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'answer-option';
            optionElement.textContent = option;
            optionElement.onclick = () => this.selectAnswer(index);
            
            this.ui.answerOptions.appendChild(optionElement);
        });
    }

    selectAnswer(index) {
        if (!this.gameState.isGameActive) return;

        document.querySelectorAll('.answer-option').forEach(option => {
            option.classList.remove('selected');
        });

        const selectedOption = document.querySelectorAll('.answer-option')[index];
        if (selectedOption) {
            selectedOption.classList.add('selected');
            this.gameState.selectedAnswer = index;
            this.ui.submitBtn.disabled = false;
            
            console.log(`✏️ Selected answer ${index + 1}`);
        }
    }

    async submitAnswer() {
        if (this.gameState.selectedAnswer === null || !this.gameState.isGameActive) return;

        const question = this.gameState.currentQuestions[this.gameState.currentQuestionIndex];
        const isCorrect = this.gameState.selectedAnswer === question.correct;
        
        if (isCorrect) {
            this.gameState.correctAnswers++;
        }

        this.showAnswerFeedback(question.correct, this.gameState.selectedAnswer);
        this.ui.submitBtn.disabled = true;
        this.gameState.isGameActive = false;

        await this.delay(1000);
        this.showExplanationModal(isCorrect, question.explanation);

        console.log(`${isCorrect ? '✅' : '❌'} Answer ${isCorrect ? 'correct' : 'incorrect'}`);
    }

    showAnswerFeedback(correctIndex, selectedIndex) {
        const options = document.querySelectorAll('.answer-option');
        
        options.forEach((option, index) => {
            if (index === correctIndex) {
                option.classList.add('correct');
            } else if (index === selectedIndex && selectedIndex !== correctIndex) {
                option.classList.add('incorrect');
            }
            
            option.onclick = null;
            option.style.cursor = 'default';
        });
    }

    showExplanationModal(isCorrect, explanation) {
        const modal = this.ui.explanationModal;
        
        if (isCorrect) {
            this.ui.modalIcon.className = 'fas fa-check-circle modal-icon success';
            this.ui.modalTitle.textContent = 'כל הכבוד!';
            this.ui.modalResult.textContent = 'תשובה נכונה!';
            this.ui.modalResult.className = 'modal-result success';
        } else {
            this.ui.modalIcon.className = 'fas fa-times-circle modal-icon error';
            this.ui.modalTitle.textContent = 'לא נורא!';
            this.ui.modalResult.textContent = 'תשובה שגויה';
            this.ui.modalResult.className = 'modal-result error';
        }

        this.ui.explanationText.textContent = explanation;
        modal.style.display = 'flex';
    }

    closeModal() {
        this.ui.explanationModal.style.display = 'none';
    }

    async nextQuestion() {
        this.closeModal();
        this.gameState.currentQuestionIndex++;
        this.gameState.isGameActive = true;
        
        await this.delay(300);
        this.loadQuestion();
    }

    endGame() {
        this.gameState.isGameActive = false;
        this.showGameResults();
        
        console.log(`🎉 Game completed! Score: ${this.gameState.correctAnswers}/${this.gameState.currentQuestions.length}`);
    }

    showGameResults() {
        this.hideAllScreens();
        
        const total = this.gameState.currentQuestions.length;
        const correct = this.gameState.correctAnswers;
        const incorrect = total - correct;
        const percentage = Math.round((correct / total) * 100);
        
        this.ui.finalScore.textContent = `${percentage}%`;
        this.ui.correctAnswersResult.textContent = correct;
        this.ui.incorrectAnswers.textContent = incorrect;
        this.ui.totalAnswered.textContent = total;
        
        if (percentage >= 90) {
            this.ui.resultsIcon.className = 'fas fa-trophy results-icon';
            this.ui.resultsIcon.style.color = '#f59e0b';
        } else if (percentage >= 70) {
            this.ui.resultsIcon.className = 'fas fa-medal results-icon';
            this.ui.resultsIcon.style.color = '#10b981';
        } else {
            this.ui.resultsIcon.className = 'fas fa-certificate results-icon';
            this.ui.resultsIcon.style.color = '#6b7280';
        }
        
        this.ui.gameResults.style.display = 'block';
    }

    exitGame() {
        if (this.gameState.isGameActive) {
            if (confirm('האם אתה בטוח שברצונך לעזוב את המשחק? הציון לא יישמר.')) {
                this.gameState.isGameActive = false;
                this.showWelcomeScreen();
            }
        } else {
            this.showWelcomeScreen();
        }
    }

    restartGame() {
        if (this.gameState.currentMode) {
            this.startGame(this.gameState.currentMode);
        } else {
            this.showWelcomeScreen();
        }
    }

    backToHome() {
        this.showWelcomeScreen();
    }

    showError(message) {
        alert(`❌ שגיאה: ${message}`);
        this.showWelcomeScreen();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Global game instance
let gameManager;

// Global functions for HTML onclick events
function startGame(mode) {
    gameManager.startGame(mode);
}

function submitAnswer() {
    gameManager.submitAnswer();
}

function selectAnswer(index) {
    gameManager.selectAnswer(index);
}

function nextQuestion() {
    gameManager.nextQuestion();
}

function closeModal() {
    gameManager.closeModal();
}

function exitGame() {
    gameManager.exitGame();
}

function restartGame() {
    gameManager.restartGame();
}

function backToHome() {
    gameManager.backToHome();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Quiz Game Manager...');
    gameManager = new QuizGameManager();
});

// Performance monitoring
if (typeof performance !== 'undefined') {
    window.addEventListener('load', () => {
        const loadTime = performance.now();
        console.log(`⚡ Game loaded in ${Math.round(loadTime)}ms`);
    });
}
