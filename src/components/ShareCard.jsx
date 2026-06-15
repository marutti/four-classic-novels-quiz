import { useRef, useEffect } from 'react';
import { storage } from '../utils/storage';

export default function ShareCard({ correctCount, totalCount, correctRate, encouragement, novel, onClose }) {
  const cardRef = useRef(null);

  useEffect(() => {
    storage.recordShare();
  }, []);

  const handleSave = async () => {
    if (cardRef.current) {
      try {
        const canvas = document.createElement('canvas');
        const scale = 2;
        const rect = cardRef.current.getBoundingClientRect();
        canvas.width = rect.width * scale;
        canvas.height = rect.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);

        const html = cardRef.current;
        const serializer = new XMLSerializer();
        const htmlString = serializer.serializeToString(html);

        const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(htmlString)}`;
        const img = new Image();
        img.onload = () => {
          ctx.fillStyle = '#FAF7F2';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, rect.width, rect.height);

          const link = document.createElement('a');
          link.download = `四大名著答题_${novel}_${correctRate}分.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        };
        img.src = dataUrl;
      } catch (e) {
        console.error('Failed to save card:', e);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        ref={cardRef}
        className="bg-cream p-6 rounded-2xl shadow-2xl max-w-sm w-full"
        style={{ width: '320px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Card content */}
        <div className="text-center mb-4">
          <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-vermilion flex items-center justify-center">
            <span className="text-3xl text-cream font-bold">四</span>
          </div>
          <h3 className="text-lg font-bold text-ink">四大名著答题器</h3>
          <p className="text-sm text-ink/60">{novel} · 青少年文学常识</p>
        </div>

        <div className="bg-white rounded-xl p-4 mb-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-4xl font-bold text-vermilion">{correctRate}%</span>
            <div className="text-right">
              <div className="text-sm text-ink/60">答对题数</div>
              <div className="text-lg font-semibold text-ink">{correctCount} / {totalCount}</div>
            </div>
          </div>

          <div className="text-center py-3 bg-vermilion/10 rounded-lg">
            <span className="text-vermilion font-semibold">{encouragement}</span>
          </div>
        </div>

        <div className="text-center text-xs text-ink/40">
          识别图中二维码，开始挑战！
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-white text-ink font-medium rounded-xl border border-ink/10 hover:bg-ink/5 transition-colors"
          >
            关闭
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-vermilion text-cream font-medium rounded-xl hover:bg-vermilion/90 transition-colors"
          >
            保存图片
          </button>
        </div>
      </div>
    </div>
  );
}
