import { useState, useCallback } from 'react';
import HomePage from './pages/HomePage';
import QuizPage from './pages/QuizPage';
import ResultPage from './pages/ResultPage';
import ReviewPage from './pages/ReviewPage';
import Toast from './components/Toast';
import { questionData } from './data';
import { selectQuestionsByDifficulty, excludeRecentQuestions } from './utils/quiz';
import { storage } from './utils/storage';

const QUESTION_COUNT = 10;

export default function App() {
  const [page, setPage] = useState('home');
  const [selectedNovel, setSelectedNovel] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, duration = 2000) => {
    setToast({ message, duration });
  }, []);

  const startQuiz = useCallback((novel) => {
    const questions = questionData[novel];
    if (!questions || questions.length === 0) {
      showToast('该名著题库正在建设中，敬请期待！');
      return;
    }

    const recentIds = storage.getRecentQuestions().flat();
    const filteredQuestions = excludeRecentQuestions(questions, recentIds);
    const shuffledQuestions = selectQuestionsByDifficulty(
      filteredQuestions,
      QUESTION_COUNT,
      { junior: 4, middle: 3, senior: 3 }
    );

    if (shuffledQuestions.length < QUESTION_COUNT) {
      const fallback = questions.filter(q => !shuffledQuestions.find(sq => sq.id === q.id));
      const shuffledFallback = [...shuffledQuestions, ...fallback].slice(0, QUESTION_COUNT);
      setQuizData({
        questions: shuffledFallback,
        currentIndex: 0,
        userAnswers: [],
        showFeedback: false,
        startTime: Date.now(),
        selectedNovel: novel,
      });
    } else {
      setQuizData({
        questions: shuffledQuestions,
        currentIndex: 0,
        userAnswers: [],
        showFeedback: false,
        startTime: Date.now(),
        selectedNovel: novel,
      });
    }

    storage.recordRoundStart();
    setSelectedNovel(novel);
    setPage('quiz');
  }, [showToast]);

  const answerQuestion = useCallback((answer) => {
    if (!quizData) return;

    const newUserAnswers = [...quizData.userAnswers, answer];
    const newQuizData = {
      ...quizData,
      userAnswers: newUserAnswers,
      showFeedback: true,
    };
    setQuizData(newQuizData);
  }, [quizData]);

  const nextQuestion = useCallback(() => {
    if (!quizData) return;

    const nextIndex = quizData.currentIndex + 1;

    if (nextIndex >= quizData.questions.length) {
      const questionIds = quizData.questions.map(q => q.id);
      storage.addRecentQuestions(questionIds);

      const correctCount = quizData.questions.filter(
        (q, i) => q.answer === quizData.userAnswers[i]
      ).length;
      storage.recordRoundComplete(correctCount, quizData.questions.length);

      for (let i = 0; i < quizData.questions.length; i++) {
        const isCorrect = quizData.questions[i].answer === quizData.userAnswers[i];
        storage.recordQuestionAnswer(
          quizData.questions[i].id,
          isCorrect,
          0
        );
      }

      setPage('result');
    } else {
      setQuizData({
        ...quizData,
        currentIndex: nextIndex,
        showFeedback: false,
      });
    }
  }, [quizData]);

  const replayQuiz = useCallback(() => {
    storage.recordReplay();
    if (selectedNovel) {
      startQuiz(selectedNovel);
    }
  }, [selectedNovel, startQuiz]);

  const goHome = useCallback(() => {
    setPage('home');
    setQuizData(null);
    setSelectedNovel(null);
  }, []);

  const goToReview = useCallback(() => {
    setPage('review');
  }, []);

  if (toast) {
    setTimeout(() => setToast(null), toast.duration);
  }

  return (
    <div className="min-h-screen bg-cream">
      {page === 'home' && (
        <HomePage
          onStartQuiz={startQuiz}
          onShowToast={showToast}
        />
      )}
      {page === 'quiz' && quizData && (
        <QuizPage
          quizData={quizData}
          onAnswer={answerQuestion}
          onNext={nextQuestion}
          onExit={goHome}
        />
      )}
      {page === 'result' && quizData && (
        <ResultPage
          quizData={quizData}
          onReplay={replayQuiz}
          onGoHome={goHome}
          onReview={goToReview}
          onShowToast={showToast}
        />
      )}
      {page === 'review' && quizData && (
        <ReviewPage
          quizData={quizData}
          onBack={goHome}
        />
      )}
      {toast && <Toast message={toast.message} />}
    </div>
  );
}
