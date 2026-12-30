package com.testing.chatbackend.dto;

import java.util.List;

public record MessagePageResponse(

        List<ChatMessageResponse> messages,
                                  Long nextCursor,
                                  boolean hasMore
) {
}
