package com.testing.chatbackend.dto;
import java.time.LocalDateTime;

public record ChatMessageResponse(
        Long id,
        String sender,
        String content,
        LocalDateTime createdAt
) {
}