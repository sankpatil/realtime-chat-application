
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const SOCKET_URL = import.meta.env.VITE_WS_URL;

const stompClient = new Client({
    webSocketFactory: () => new SockJS(SOCKET_URL),

    reconnectDelay: 5000,

    onConnect: () => {
        console.log("WebSocket Connected Successfully!");
    },

    onDisconnect: () => {
        console.log("WebSocket Disconnected!");
    },

    onStompError: (frame) => {
        console.error(
            "STOMP Error:",
            frame.headers["message"]
        );
        console.error("Details:", frame.body);
    },

    onWebSocketError: (error) => {
        console.error("WebSocket Error:", error);
    }
});

export const connectWebSocket = (
    onMessageReceived,
    onConnectionChange
) => {
    stompClient.onConnect = () => {
        console.log("WebSocket Connected Successfully!");

        onConnectionChange?.(true);

        stompClient.subscribe("/topic/messages", (message) => {
            const receivedMessage = JSON.parse(message.body);
            onMessageReceived(receivedMessage);
        });
    };

    stompClient.onWebSocketClose = () => {
        console.log("WebSocket Connection Closed!");
        onConnectionChange?.(false);
    };

    if (!stompClient.active) {
        stompClient.activate();
    }
};

export const sendWebSocketMessage = (message) => {
    if (!stompClient.connected) {
        console.error("WebSocket is not connected!");
        return;
    }

    stompClient.publish({
        destination: "/app/chat.send",
        body: JSON.stringify(message)
    });
};

export const disconnectWebSocket = () => {
    if (stompClient.active) {
        stompClient.deactivate();
    }
};
