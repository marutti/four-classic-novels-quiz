import { useState } from 'react';
import { difficultyColors } from '../data';

export default function ReviewPage({ quizData, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showDetail, setShowDetail] = useState(false);

  const { questions, userAnswers } = quizData;
  const currentQuestion = questions[currentIndex];
  const userAnswer = userAnswers[currentIndex];
  const isCorrect = currentQuestion.answer === userAnswer;

  const handlePrev = () => {
    setShowDetail(false);
    setCurrentIndex(Math.max(0, currentIndex - 1));
  };

  const handleNext = () => {
    setShowDetail(false);
    setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1));
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      {/* Header */}
      <header className="sticky top-0 bg-cream/95 backdrop-blur-sm z-10 px-4 py-4 border-b border-ink/5">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-ink/5 transition-colors"
          >
            <svg className="w-5 h-5 text-ink" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="text-center">
            <span className="font-semibold text-ink">题目回顾</span>
            <span className="text-sm text-ink/60 ml-2">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>
          <div className="w-10" />
        </div>

        {/* Progress */}
        <div className="flex gap-1.5 mt-3 justify-center">
          {questions.map((q, i) => {
            const correct = q.answer === userAnswers[i];
            return (
              <div
                key={q.id}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex ? 'w-4 bg-vermilion' : correct ? 'bg-correct-green' : 'bg-wrong-red'
                }`}
              />
            );
          })}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-6">
        <div className="max-w-md mx-auto">
          {/* Question header */}
          <div className="flex items-center gap-2 mb-4">
            <span
              className="text-xs px-3 py-1 rounded-full text-white"
              style={{ backgroundColor: difficultyColors[currentQuestion.difficulty] }}
            >
              {currentQuestion.difficulty}
            </span>
            <span className="text-xs px-3 py-1 bg-deep-cyan/10 text-deep-cyan rounded-full">
              {currentQuestion.category}
            </span>
          </div>

          {/* Question */}
          <h2 className="text-xl font-semibold text-ink mb-6 leading-relaxed">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isCorrectAnswer = option === currentQuestion.answer;
              const isUserAnswer = option === userAnswer;

              let style = 'border-ink/10 bg-white ';
              if (isCorrectAnswer) {
                style = 'border-correct-green bg-correct-green/10 text-correct-green';
              } else if (isUserAnswer && !isCorrect) {
                style = 'border-wrong-red bg-wrong-red/10 text-wrong-red';
              }

              return (
                <div
                  key={option}
                  className={`w-full p-4 rounded-xl text-left font-medium transition-all duration-200 border-2 ${style}`}
                >
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-ink/5 mr-3 text-sm font-medium text-ink/70">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                  {isCorrectAnswer && (
                    <span className="ml-2 text-sm">✓ 正确答案</span>
                  )}
                  {isUserAnswer && !isCorrect && (
                    <span className="ml-2 text-sm">✗ 你的回答</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Analysis */}
          <div className={`mt-6 p-4 rounded-xl ${isCorrect ? 'bg-correct-green/10' : 'bg-wrong-red/10'}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-lg ${isCorrect ? 'text-correct-green' : 'text-wrong-red'}`}>
                {isCorrect ? '✓ 回答正确' : '✗ 回答错误'}
              </span>
            </div>
            <p className="text-sm text-ink/80 mb-3">
              {currentQuestion.brief}
            </p>

            {currentQuestion.detail && (
              <div>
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
        </div>
      </main>

      {/* Footer */}
      <footer className="sticky bottom-0 bg-cream/95 backdrop-blur-sm border-t border-ink/5 px-4 py-4">
        <div className="flex gap-3 max-w-md mx-auto">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-1 py-3 bg-white text-ink font-medium rounded-xl border border-ink/10 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-ink/5 transition-colors"
          >
            上一题
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex === questions.length - 1}
            className="flex-1 py-3 bg-vermilion text-cream font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-vermilion/90 transition-colors"
          >
            下一题
          </button>
        </div>
      </footer>
    </div>
  );
}
