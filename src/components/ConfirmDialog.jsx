export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative bg-cream rounded-2xl p-6 max-w-sm w-full shadow-xl">
        <h3 className="text-lg font-semibold text-ink mb-2">{title}</h3>
        <p className="text-ink/70 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-ink/20 text-ink font-medium hover:bg-ink/5 transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-vermilion text-cream font-medium hover:bg-vermilion/90 transition-colors"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}
