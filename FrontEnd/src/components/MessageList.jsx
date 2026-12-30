function MessageList({
    messages,
    username,
    loading,
    loadingOlder,
    chatContainerRef,
    messagesEndRef,
    onScroll
}) {
    return (
        <div
            ref={chatContainerRef}
            onScroll={onScroll}
            className="h-[500px] overflow-y-auto bg-slate-50 px-4 py-4"
        >
            {loading && (
                <p className="py-4 text-center text-sm text-slate-500">
                    Loading messages...
                </p>
            )}

            {loadingOlder && (
                <p className="py-3 text-center text-sm text-slate-500">
                    Loading older messages...
                </p>
            )}

            {!loading && messages.length === 0 && (
                <div className="flex h-full items-center justify-center">
                    <p className="text-sm text-slate-400">
                        No messages yet. Start the conversation!
                    </p>
                </div>
            )}

            <div className="flex flex-col gap-3">
                {messages.map((message) => {
                    const isOwnMessage =
                        message.sender?.toLowerCase() ===
                        username?.trim().toLowerCase();

                    return (
                        <div
                            key={message.id}
                            className={`flex ${
                                isOwnMessage
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                                    isOwnMessage
                                        ? "rounded-br-sm bg-emerald-500 text-white"
                                        : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                                }`}
                            >
                                {!isOwnMessage && (
                                    <p className="mb-1 text-xs font-semibold text-emerald-600">
                                        {message.sender}
                                    </p>
                                )}

                                <p className="break-words text-sm">
                                    {message.content}
                                </p>

                                <p
                                    className={`mt-1 text-right text-[10px] ${
                                        isOwnMessage
                                            ? "text-emerald-100"
                                            : "text-slate-400"
                                    }`}
                                >
                                    {message.createdAt
                                        ? new Date(
                                              message.createdAt
                                          ).toLocaleTimeString([], {
                                              hour: "2-digit",
                                              minute: "2-digit"
                                          })
                                        : ""}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div ref={messagesEndRef} />
        </div>
    );
}

export default MessageList;