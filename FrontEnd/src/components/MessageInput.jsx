
function MessageInput({
    username,
    content,
    setContent,
    onSendMessage
}) {
    const remainingCharacters = 1000 - content.length;

    const handleSubmit = (event) => {
        event.preventDefault();

        const trimmedContent = content.trim();

        if (!username.trim() || !trimmedContent) {
            return;
        }

        if (trimmedContent.length > 1000) {
            return;
        }

        onSendMessage();
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-white p-4"
        >
            <div className="flex items-center gap-3">
                <input
                    type="text"
                    value={content}
                    onChange={(event) =>
                        setContent(event.target.value.slice(0, 1000))
                    }
                    placeholder="Type your message..."
                    maxLength={1000}
                    className="flex-1 rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

                <button
                    type="submit"
                    disabled={!username.trim() || !content.trim()}
                    className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Send
                </button>
            </div>

            <p className="mt-2 text-right text-xs text-slate-400">
                {remainingCharacters} characters remaining
            </p>
        </form>
    );
}

export default MessageInput;
