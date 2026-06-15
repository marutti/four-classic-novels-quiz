import { useState, useMemo } from 'react';
import ProgressBar from '../components/ProgressBar';
import ConfirmDialog from '../components/ConfirmDialog';
import { difficultyColors } from '../data';
import { shuffleArray } from '../utils/quiz';

export default function QuizPage({ quizData, onAnswer, onNext, onExit }) {
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const { questions, currentIndex, userAnswers, showFeedback } = quizData;
  const currentQuestion = questions[currentIndex];

  const shuffledOptions = useMemo(() => {
    return shuffleArray(currentQuestion.options);
  }, [currentQuestion.id]);

  const userAnswer = userAnswers[currentIndex];
  const isCorrect = userAnswer === currentQuestion.answer;

  const handleSelectOption = (option) => {
    if (showFeedback) return;
    onAnswer(option);
    setShowDetail(false);
  };

  const handleNext = () => {
    onNext();
    setShowDetail(false);
  };

  const handleExit = () => {
    setShowExitDialog(true);
  };

  const confirmExit = () => {
    setShowExitDialog(false);
    onExit();
  };

  const getOptionStyle = (option) => {
    const baseStyle = 'w-full p-4 rounded-xl text-left font-medium transition-all duration-200 border-2 ';

    if (!showFeedback) {
      return baseStyle + 'border-ink/10 bg-white hover:border-vermilion hover:bg-vermilion/5 cursor-pointer';
    }

    if (option === currentQuestion.answer) {
      return baseStyle + 'border-correct-green bg-correct-green/10 text-correct-green';
    }

    if (option === userAnswer && !isCorrect) {
      return baseStyle + 'border-wrong-red bg-wrong-red/10 text-wrong-red';
    }

    return baseStyle + 'border-ink/10 bg-white/50 text-ink/50';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-cream/95 backdrop-blur-sm z-10 px-4 py-4 border-b border-ink/5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleExit}
            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-ink/5 transition-colors"
          >
            <svg className="w-5 h-5 text-ink" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-ink/70">{quizData.selectedNovel}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: difficultyColors[currentQuestion.difficulty] }}
            >
              {currentQuestion.difficulty}
            </span>
          </div>
          <div className="w-10" />
        </div>
        <ProgressBar current={currentIndex + 1} total={questions.length} />
      </header>

      {/* Question */}
      <main className="flex-1 px-4 py-6">
        <div className="max-w-md mx-auto">
          {/* Category tag */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs px-3 py-1 bg-deep-cyan/10 text-deep-cyan rounded-full font-medium">
              {currentQuestion.category}
            </span>
          </div>

          {/* Question text */}
          <h2 className="text-xl font-semibold text-ink mb-6 leading-relaxed">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {shuffledOptions.map((option, index) => (
              <button
                key={`${currentQuestion.id}-${option}`}
                onClick={() => handleSelectOption(option)}
                className={getOptionStyle(option)}
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-ink/5 mr-3 text-sm font-medium text-ink/70">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </button>
            ))}
          </div>

          {/* Feedback */}
          {showFeedback && (
            <div className={`mt-6 p-4 rounded-xl ${isCorrect ? 'bg-correct-green/10' : 'bg-wrong-red/10'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-lg ${isCorrect ? 'text-correct-green' : 'text-wrong-red'}`}>
                  {isCorrect ? '回答正确！' : '回答错误'}
                </span>
              </div>
              <p className="text-sm text-ink/80 mb-3">
                <span className="font-medium">答案：</span>
                <span className="text-correct-green">{currentQuestion.answer}</span>
              </p>
              <p className="text-sm text-ink/70">
                {currentQuestion.brief}
              </p>

              {/* Detail toggle */}
              {currentQuestion.detail && (
                <div className="mt-3">
                  <button
                    onClick={() => setShowDetail(!showDetail)}
                    className="text-sm text-deep-cyan hover:text-deep-cyan/80 font-medium"
                  >
                    {showDetail ? '收起详细解析 ▲' : '查看详细解析 ▼'}
                  </button>
                  {showDetail && (
                    <p className="mt-2 text-sm text-ink/60 leading-relaxed">
                      {currentQuestion.detail}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      {showFeedback && (
        <footer className="sticky bottom-0 bg-cream/95 backdrop-blur-sm border-t border-ink/5 px-4 py-4">
          <div className="max-w-md mx-auto">
            <button
              onClick={handleNext}
              className="w-full py-4 bg-vermilion text-cream font-semibold rounded-xl hover:bg-vermilion/90 transition-colors shadow-md"
            >
              {currentIndex === questions.length - 1 ? '查看结果' : '下一题'}
            </button>
          </div>
        </footer>
      )}

      {/* Exit confirmation dialog */}
      <ConfirmDialog
        isOpen={showExitDialog}
        title="退出答题"
        message="退出将丢失本轮答题进度，确定退出吗？"
        onConfirm={confirmExit}
        onCancel={() => setShowExitDialog(false)}
      />
    </div>
  );
}
