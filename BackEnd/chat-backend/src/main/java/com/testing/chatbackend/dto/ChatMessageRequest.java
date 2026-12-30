package com.testing.chatbackend.dto;

public record ChatMessageRequest(
        String sender,
        String content
) {
}
