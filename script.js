// Global variables
let questions = [];
let currentQuestionIndex = 0;
let userAnswers = {};
let timeLeft = 600; // 10 minutes in seconds
let timerInterval;
let candidateInfo = {};

// DOM elements
const registrationSection = document.getElementById('registration-section');
const examSection = document.getElementById('exam-section');
const resultsSection = document.getElementById('results-section');
const registrationForm = document.getElementById('registration-form');
const candidateNameInput = document.getElementById('candidate-name');
const candidateEmailInput = document.getElementById('candidate-email');
const candidateDisplayName = document.getElementById('candidate-display-name');
const candidateDisplayEmail = document.getElementById('candidate-display-email');
const timerElement = document.getElementById('timer');
const progressElement = document.getElementById('progress');
const currentQuestionElement = document.getElementById('current-question');
const totalQuestionsElement = document.getElementById('total-questions');
const questionTextElement = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitExamBtn = document.getElementById('submit-exam');
const scoreElement = document.getElementById('score');
const resultStatusElement = document.getElementById('result-status');
const resultMessageElement = document.getElementById('result-message');
const answersListElement = document.getElementById('answers-list');
const downloadCertificateBtn = document.getElementById('download-certificate');
const retakeExamBtn = document.getElementById('retake-exam');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadQuestions();
    setupEventListeners();
    showSection('registration');
});

// Load questions from JSON file
async function loadQuestions() {
    try {
        const response = await fetch('question.json');
        questions = await response.json();
        totalQuestionsElement.textContent = questions.length;
    } catch (error) {
        console.error('Error loading questions:', error);
        alert('Error loading questions. Please refresh the page.');
    }
}

// Setup event listeners
function setupEventListeners() {
    registrationForm.addEventListener('submit', handleRegistration);
    prevBtn.addEventListener('click', previousQuestion);
    nextBtn.addEventListener('click', nextQuestion);
    submitExamBtn.addEventListener('click', submitExam);
    retakeExamBtn.addEventListener('click', retakeExam);
    downloadCertificateBtn.addEventListener('click', downloadCertificate);
}

// Handle registration form submission
function handleRegistration(e) {
    e.preventDefault();
    
    const name = candidateNameInput.value.trim();
    const email = candidateEmailInput.value.trim();
    
    if (!name || !email) {
        alert('Please fill in all fields.');
        return;
    }
    
    candidateInfo = { name, email };
    candidateDisplayName.textContent = name;
    candidateDisplayEmail.textContent = email;
    
    startExam();
}

// Start the exam
function startExam() {
    currentQuestionIndex = 0;
    userAnswers = {};
    timeLeft = 600;
    
    showSection('exam');
    startTimer();
    displayQuestion();
    updateNavigationButtons();
}

// Start the timer
function startTimer() {
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitExam();
        }
    }, 1000);
}

// Update timer display
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    const progress = ((600 - timeLeft) / 600) * 100;
    progressElement.style.width = `${progress}%`;
    
    // Change color as time runs out
    if (timeLeft <= 60) {
        timerElement.classList.add('text-red-600', 'animate-pulse');
    } else if (timeLeft <= 180) {
        timerElement.classList.add('text-orange-500');
    }
}

// Display current question
function displayQuestion() {
    const question = questions[currentQuestionIndex];
    currentQuestionElement.textContent = currentQuestionIndex + 1;
    questionTextElement.textContent = question.question;
    
    // Clear previous options
    optionsContainer.innerHTML = '';
    
    // Create option buttons
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'p-4 border-2 border-gray-200 rounded-xl cursor-pointer transition-all duration-300 bg-gray-50 hover:border-indigo-500 hover:bg-white hover:-translate-y-1 hover:shadow-lg option';
        optionElement.textContent = option;
        optionElement.dataset.index = index;
        
        // Check if this option was previously selected
        if (userAnswers[currentQuestionIndex] === index) {
            optionElement.classList.add('border-indigo-500', 'bg-indigo-50', 'selected');
        }
        
        optionElement.addEventListener('click', () => selectOption(index));
        optionsContainer.appendChild(optionElement);
    });
}

// Select an option
function selectOption(optionIndex) {
    // Remove previous selection
    optionsContainer.querySelectorAll('.option').forEach(option => {
        option.classList.remove('border-indigo-500', 'bg-indigo-50', 'selected');
    });
    
    // Add selection to clicked option
    const selectedOption = optionsContainer.querySelector(`[data-index="${optionIndex}"]`);
    selectedOption.classList.add('border-indigo-500', 'bg-indigo-50', 'selected');
    
    // Store the answer
    userAnswers[currentQuestionIndex] = optionIndex;
    
    // Update navigation buttons
    updateNavigationButtons();
}

// Update navigation buttons
function updateNavigationButtons() {
    prevBtn.disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.style.display = 'none';
        submitExamBtn.style.display = 'block';
    } else {
        nextBtn.style.display = 'block';
        submitExamBtn.style.display = 'none';
    }
}

// Go to previous question
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
        updateNavigationButtons();
    }
}

// Go to next question
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
        updateNavigationButtons();
    }
}

// Submit the exam
function submitExam() {
    clearInterval(timerInterval);
    
    const score = calculateScore();
    const passed = score >= 10;
    
    showSection('results');
    displayResults(score, passed);
    displayAnswerReview();
    
    if (passed) {
        downloadCertificateBtn.style.display = 'block';
    }
}

// Calculate score
function calculateScore() {
    let correctAnswers = 0;
    
    questions.forEach((question, index) => {
        if (userAnswers[index] === question.correct_answer) {
            correctAnswers++;
        }
    });
    
    return correctAnswers;
}

// Display results
function displayResults(score, passed) {
    scoreElement.textContent = score;
    
    if (passed) {
        resultStatusElement.textContent = 'Congratulations! You Passed!';
        resultStatusElement.className = 'text-3xl font-bold text-green-600 mb-4';
        resultMessageElement.textContent = `You scored ${score} out of 20 questions correctly. You have successfully completed the CEG Consultancy IELTS Certification Exam!`;
    } else {
        resultStatusElement.textContent = 'Try Again';
        resultStatusElement.className = 'text-3xl font-bold text-red-600 mb-4';
        resultMessageElement.textContent = `You scored ${score} out of 20 questions correctly. You need at least 10 correct answers to pass. Please retake the exam to improve your score.`;
    }
}

// Display answer review
function displayAnswerReview() {
    answersListElement.innerHTML = '';
    
    questions.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const isCorrect = userAnswer === question.correct_answer;
        
        const answerItem = document.createElement('div');
        answerItem.className = `p-6 rounded-2xl border-l-4 ${isCorrect ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`;
        
        answerItem.innerHTML = `
            <div class="font-semibold text-gray-800 mb-4 text-lg">Question ${index + 1}: ${question.question}</div>
            <div class="space-y-2 mb-4">
                ${question.options.map((option, optionIndex) => {
                    let className = 'p-3 rounded-lg text-sm';
                    if (optionIndex === question.correct_answer) {
                        className += ' bg-green-200 text-green-800 font-semibold';
                    } else if (optionIndex === userAnswer && !isCorrect) {
                        className += ' bg-red-200 text-red-800 font-semibold';
                    } else {
                        className += ' bg-gray-100 text-gray-700';
                    }
                    return `<div class="${className}">${option}</div>`;
                }).join('')}
            </div>
            <div class="text-sm text-gray-600 italic pt-3 border-t border-gray-200">
                <strong>Explanation:</strong> ${question.explanation}
            </div>
        `;
        
        answersListElement.appendChild(answerItem);
    });
}

// Retake exam
function retakeExam() {
    showSection('registration');
    registrationForm.reset();
    candidateInfo = {};
}

// Download certificate
function downloadCertificate() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;
    
    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    
    // Inner border
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
    
    // Title
    ctx.fillStyle = '#1e40af';
    ctx.font = 'bold 36px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF COMPLETION', canvas.width / 2, 100);
    
    // Subtitle
    ctx.fillStyle = '#6b7280';
    ctx.font = '20px Inter, sans-serif';
    ctx.fillText('IELTS Certification Exam', canvas.width / 2, 130);
    
    // This is to certify that
    ctx.fillStyle = '#374151';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText('This is to certify that', canvas.width / 2, 200);
    
    // Candidate name
    ctx.fillStyle = '#1e40af';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillText(candidateInfo.name, canvas.width / 2, 250);
    
    // Has successfully completed
    ctx.fillStyle = '#374151';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText('has successfully completed the', canvas.width / 2, 300);
    
    // Exam details
    ctx.fillStyle = '#1e40af';
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillText('CEG Consultancy IELTS Certification Exam', canvas.width / 2, 340);
    
    // Score
    const score = calculateScore();
    ctx.fillStyle = '#374151';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText(`with a score of ${score} out of 20 questions`, canvas.width / 2, 380);
    
    // Date
    const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    ctx.fillText(`on ${currentDate}`, canvas.width / 2, 410);
    
    // CEG Consultancy
    ctx.fillStyle = '#1e40af';
    ctx.font = 'bold 20px Inter, sans-serif';
    ctx.fillText('CEG Consultancy', canvas.width / 2, 480);
    
    // Signature line
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width - 200, 520);
    ctx.lineTo(canvas.width - 50, 520);
    ctx.stroke();
    
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Authorized Signature', canvas.width - 125, 540);
    
    // Convert canvas to image and download
    const link = document.createElement('a');
    link.download = `CEG_Consultancy_Certificate_${candidateInfo.name.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL();
    link.click();
}

// Show specific section
function showSection(sectionName) {
    // Hide all sections
    registrationSection.classList.add('hidden');
    examSection.classList.add('hidden');
    resultsSection.classList.add('hidden');
    
    // Show selected section
    switch(sectionName) {
        case 'registration':
            registrationSection.classList.remove('hidden');
            break;
        case 'exam':
            examSection.classList.remove('hidden');
            break;
        case 'results':
            resultsSection.classList.remove('hidden');
            break;
    }
}

// Add some custom CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    .animate-fade-in {
        animation: fadeIn 0.5s ease-in-out;
    }
    
    .option:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }
    
    .option.selected {
        background: linear-gradient(135deg, #3b82f6, #8b5cf6) !important;
        color: white !important;
        border-color: #3b82f6 !important;
    }
`;
document.head.appendChild(style);
