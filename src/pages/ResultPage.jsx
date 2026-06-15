import { useState, useRef } from 'react';
import { getEncouragementText } from '../utils/quiz';
import { difficultyColors } from '../data';
import ShareCard from '../components/ShareCard';

export default function ResultPage({ quizData, onReplay, onGoHome, onReview, onShowToast }) {
  const [showShareCard, setShowShareCard] = useState(false);

  const { questions, userAnswers } = quizData;

  const correctCount = questions.filter(
    (q, i) => q.answer === userAnswers[i]
  ).length;
  const correctRate = Math.round((correctCount / questions.length) * 100);
  const encouragement = getEncouragementText(correctRate);

  const handleShare = () => {
    onShowToast('长按图片保存或分享');
    setShowShareCard(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="pt-12 pb-8 px-4 text-center bg-gradient-to-b from-vermilion/10 to-transparent">
        <h1 className="text-2xl font-bold text-ink mb-2">答题完成！</h1>
        <p className="text-ink/60">{encouragement}</p>
      </header>

      {/* Stats */}
      <main className="flex-1 px-4 pb-8">
        <div className="max-w-md mx-auto">
          {/* Score card */}
          <div className="bg-white rounded-2xl p-6 shadow-md mb-6">
            <div className="flex items-center justify-center gap-8 mb-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-vermilion">{correctCount}</div>
                <div className="text-sm text-ink/60 mt-1">答对</div>
              </div>
              <div className="w-px h-12 bg-ink/10" />
              <div className="text-center">
                <div className="text-4xl font-bold text-ink">{questions.length - correctCount}</div>
                <div className="text-sm text-ink/60 mt-1">答错</div>
              </div>
              <div className="w-px h-12 bg-ink/10" />
              <div className="text-center">
                <div className="text-4xl font-bold text-deep-cyan">{correctRate}%</div>
                <div className="text-sm text-ink/60 mt-1">正确率</div>
              </div>
            </div>

            {/* Question overview */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-ink/70 mb-3">答题情况</div>
              <div className="flex flex-wrap gap-2">
                {questions.map((q, i) => {
                  const isCorrect = q.answer === userAnswers[i];
                  return (
                    <div
                      key={q.id}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                        ${isCorrect ? 'bg-correct-green text-white' : 'bg-wrong-red text-white'}`}
                      title={`第${i + 1}题：${isCorrect ? '对' : '错'}`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Review button */}
          <button
            onClick={onReview}
            className="w-full py-3 mb-3 bg-white text-ink font-medium rounded-xl border border-ink/10 hover:bg-ink/5 transition-colors"
          >
            回顾错题
          </button>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onReplay}
              className="py-3 bg-vermilion text-cream font-medium rounded-xl hover:bg-vermilion/90 transition-colors"
            >
              再来一轮
            </button>
            <button
              onClick={onGoHome}
              className="py-3 bg-white text-ink font-medium rounded-xl border border-ink/10 hover:bg-ink/5 transition-colors"
            >
              返回主页
            </button>
          </div>

          {/* Share button */}
          <button
            onClick={handleShare}
            className="w-full mt-4 py-3 bg-deep-cyan text-cream font-medium rounded-xl hover:bg-deep-cyan/90 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            分享成绩
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center">
        <p className="text-xs text-ink/30">点击回顾可查看每道题的详细解析</p>
      </footer>

      {/* Share card modal */}
      {showShareCard && (
        <ShareCard
          correctCount={correctCount}
          totalCount={questions.length}
          correctRate={correctRate}
          encouragement={encouragement}
          novel={quizData.selectedNovel}
          onClose={() => setShowShareCard(false)}
        />
      )}
    </div>
  );
}
