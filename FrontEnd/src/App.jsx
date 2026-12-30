
import {
    useEffect,
    useState,
    useRef,
    useLayoutEffect
} from "react";

import {
    connectWebSocket,
    sendWebSocketMessage,
    disconnectWebSocket
} from "./services/websocket";

import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import MessageInput from "./components/MessageInput";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
function App() {
    const [username, setUsername] = useState(
    () => sessionStorage.getItem("chat-username") || ""
);
    const [content, setContent] = useState("");
    const [messages, setMessages] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [connected, setConnected] = useState(false);

    const chatContainerRef = useRef(null);
    const messagesEndRef = useRef(null);

    const nextCursorRef = useRef(null);
    const loadingOlderRef = useRef(false);

    const pendingScrollHeightRef = useRef(null);
    const shouldAutoScrollRef = useRef(false);

    const isAdmin = username.trim().toLowerCase() === "sanket";
useEffect(() => {
    sessionStorage.setItem("chat-username", username);
}, [username]);
    // 1. Load Messages + WebSocket
    useEffect(() => {
        let isMounted = true;

        connectWebSocket((message) => {
            if (!isMounted) return;

            setConnected(true);

            const container = chatContainerRef.current;

            if (container) {
                const distanceFromBottom =
                    container.scrollHeight -
                    container.scrollTop -
                    container.clientHeight;

                shouldAutoScrollRef.current =
                    distanceFromBottom < 100;
            }

            setMessages((previousMessages) => {
                const exists = previousMessages.some(
                    (item) => item.id === message.id
                );

                if (exists) return previousMessages;

                return [...previousMessages, message].sort(
                    (a, b) => a.id - b.id
                );
            });
        });

        const loadMessages = async () => {
            try {
                const response = await fetch(
                   `${API_BASE_URL}/api/messages`
                );

                if (!response.ok) {
                    throw new Error("Failed to load messages");
                }

                const data = await response.json();

                if (!isMounted) return;

                nextCursorRef.current = data.nextCursor;
                setHasMore(data.hasMore);

                shouldAutoScrollRef.current = true;

                setMessages((previousMessages) => {
                    const uniqueMessages = new Map();

                    [...data.messages, ...previousMessages].forEach(
                        (message) => {
                            uniqueMessages.set(message.id, message);
                        }
                    );

                    return [...uniqueMessages.values()].sort(
                        (a, b) => a.id - b.id
                    );
                });

            } catch (error) {
                console.error("History loading error:", error);

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadMessages();

        return () => {
            isMounted = false;
            disconnectWebSocket();
        };
    }, []);

    // 2. Auto Scroll + Preserve Scroll Position
    useLayoutEffect(() => {
        const container = chatContainerRef.current;

        if (!container) return;

        if (pendingScrollHeightRef.current !== null) {
            const previousHeight = pendingScrollHeightRef.current;

            container.scrollTop =
                container.scrollHeight - previousHeight;

            pendingScrollHeightRef.current = null;
            return;
        }

        if (shouldAutoScrollRef.current) {
            messagesEndRef.current?.scrollIntoView({
                behavior: "smooth"
            });

            shouldAutoScrollRef.current = false;
        }
    }, [messages]);

    // 3. Load Older Messages
    const loadOlderMessages = async () => {
        if (
            loadingOlderRef.current ||
            !hasMore ||
            nextCursorRef.current === null
        ) {
            return;
        }

        const container = chatContainerRef.current;

        if (!container) return;

        loadingOlderRef.current = true;
        setLoadingOlder(true);

        try {
            const previousHeight = container.scrollHeight;

            const response = await fetch(
              `${API_BASE_URL}/api/messages?cursor=${nextCursorRef.current}`
            );

            if (!response.ok) {
                throw new Error("Failed to load older messages");
            }

            const data = await response.json();

            nextCursorRef.current = data.nextCursor;
            setHasMore(data.hasMore);

            if (data.messages.length > 0) {
                pendingScrollHeightRef.current = previousHeight;

                setMessages((previousMessages) => {
                    const uniqueMessages = new Map();

                    [...data.messages, ...previousMessages].forEach(
                        (message) => {
                            uniqueMessages.set(message.id, message);
                        }
                    );

                    return [...uniqueMessages.values()].sort(
                        (a, b) => a.id - b.id
                    );
                });
            }

        } catch (error) {
            console.error("Older messages loading error:", error);

        } finally {
            loadingOlderRef.current = false;
            setLoadingOlder(false);
        }
    };

    // 4. Detect Scroll at Top
    const handleScroll = () => {
        const container = chatContainerRef.current;

        if (container && container.scrollTop <= 50) {
            loadOlderMessages();
        }
    };

    // 5. Send Message
    const handleSendMessage = () => {
        if (!username.trim() || !content.trim()) {
            return;
        }

        sendWebSocketMessage({
            sender: username.trim(),
            content: content.trim()
        });

        setContent("");
    };

    // 6. Delete All Messages
    const handleDeleteAllMessages = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete ALL chat messages? This action cannot be undone."
        );

        if (!confirmed) return;

        setDeleting(true);

        try {
            const response = await fetch(
               `${API_BASE_URL}/api/messages?username=${encodeURIComponent(username.trim())}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete messages");
            }

            setMessages([]);
            nextCursorRef.current = null;
            pendingScrollHeightRef.current = null;
            setHasMore(false);

            alert("All chat messages deleted successfully!");

        } catch (error) {
            console.error("Delete error:", error);
            alert("Unable to delete messages. Please try again.");

        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-8">

            <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">

                <ChatHeader
                    username={username}
                    isAdmin={isAdmin}
                    connected={connected}
                    deleting={deleting}
                    onDeleteAll={handleDeleteAllMessages}
                />

                {/* Username Input */}
                <div className="border-b border-slate-200 bg-white px-5 py-3">
                    <input
                        type="text"
                        placeholder="Enter username"
                        value={username}
                        onChange={(event) =>
                            setUsername(event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                <MessageList
                    messages={messages}
                    username={username}
                    loading={loading}
                    loadingOlder={loadingOlder}
                    chatContainerRef={chatContainerRef}
                    messagesEndRef={messagesEndRef}
                    onScroll={handleScroll}
                />

                <MessageInput
                    username={username}
                    content={content}
                    setContent={setContent}
                    onSendMessage={handleSendMessage}
                />

            </div>
        </div>
    );
}

export default App;
