function ChatHeader({
    username,
    isAdmin,
    connected,
    deleting,
    onDeleteAll
}) {
    return (
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">

            {/* Left Section */}
            <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-700">
                    C
                </div>

                <div>
                    <h1 className="text-lg font-bold text-slate-800">
                        Chat Room
                    </h1>

                    <p className="text-sm text-slate-500">
                        {username
                            ? `Chatting as ${username}`
                            : "Enter your username"}
                    </p>

                    <div className="mt-1 flex items-center gap-2">
                        <span
                            className={`h-2 w-2 rounded-full ${
                                connected
                                    ? "bg-green-500"
                                    : "bg-yellow-500"
                            }`}
                        />

                        <span className="text-xs text-slate-500">
                            {connected ? "Connected" : "Connecting..."}
                        </span>
                    </div>
                </div>
            </div>

            {/* Right Section */}
            {isAdmin && (
                <button
                    onClick={onDeleteAll}
                    disabled={deleting}
                    className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {deleting ? "Deleting..." : "Delete All Chats"}
                </button>
            )}

        </header>
    );
}

export default ChatHeader;