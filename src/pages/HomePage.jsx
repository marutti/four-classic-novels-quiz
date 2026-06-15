import { novels } from '../data';

export default function HomePage({ onStartQuiz, onShowToast }) {
  const handleNovelClick = (novel) => {
    if (novel.available) {
      onStartQuiz(novel.id);
    } else {
      onShowToast('该名著题库正在建设中，敬请期待！');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="pt-12 pb-8 px-4 text-center">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-vermilion flex items-center justify-center shadow-lg">
          <span className="text-4xl text-cream font-bold">四</span>
        </div>
        <h1 className="text-2xl font-bold text-ink mb-2">四大名著答题器</h1>
        <p className="text-ink/60 text-sm">青少年文学常识问答</p>
      </header>

      {/* Novel Selection */}
      <main className="flex-1 px-4 pb-8">
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
          {novels.map((novel) => (
            <button
              key={novel.id}
              onClick={() => handleNovelClick(novel)}
              className={`
                relative p-4 rounded-2xl text-left transition-all duration-200
                ${novel.available
                  ? 'bg-white shadow-md hover:shadow-lg hover:-translate-y-0.5 cursor-pointer'
                  : 'bg-white/50 shadow-sm cursor-not-allowed opacity-70'
                }
              `}
              style={{
                borderColor: novel.available ? novel.themeColor : '#ccc',
                borderWidth: '2px',
                borderStyle: 'solid',
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="text-lg font-bold"
                  style={{ color: novel.themeColor }}
                >
                  {novel.name}
                </span>
                {!novel.available && (
                  <span className="text-xs px-2 py-0.5 bg-ink/10 rounded-full text-ink/50">
                    即将开放
                  </span>
                )}
              </div>
              <p className="text-xs text-ink/50">{novel.description}</p>
            </button>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center">
        <p className="text-xs text-ink/30">四大名著 · 青少年文学常识</p>
      </footer>
    </div>
  );
}
