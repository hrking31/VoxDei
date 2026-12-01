import EmojiButton from "../EmojiButton/EmojiButton";

// Los que más se usan en un culto, a un toque; el resto, en el selector.
const EMOJIS_USADOS =["🙏", "✝️", "📢", "🎉", "❤️", "🕊️", "🔥", "📖"];

export default function FilaEmojis({ onEmoji }) {
  return (
    <div role="group" aria-label="Añadir un emoji" className="flex flex-wrap items-center justify-center gap-1.5">
      {EMOJIS_USADOS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          aria-label={`Añadir ${emoji}`}
          onClick={() => onEmoji(emoji)}
          className="cursor-pointer rounded bg-app-cabina-tecla px-2 py-1 text-xl shadow-cabina-canto hover:bg-app-cabina-borde"
        >
          {emoji}
        </button>
      ))}
      <span className="ml-3 border-l border-app-cabina-borde pl-4">
        <EmojiButton onSelect={onEmoji} />
      </span>
    </div>
  );
}
