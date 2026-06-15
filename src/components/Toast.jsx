export default function Toast({ message }) {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div className="bg-ink text-cream px-6 py-3 rounded-full shadow-lg text-sm font-medium">
        {message}
      </div>
    </div>
  );
}
