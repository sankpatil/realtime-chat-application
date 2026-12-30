
package com.testing.chatbackend.controller;

import com.testing.chatbackend.dto.ChatMessageRequest;
import com.testing.chatbackend.dto.ChatMessageResponse;
import com.testing.chatbackend.dto.MessagePageResponse;
import com.testing.chatbackend.service.ChatMessageService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class ChatMessageController {

    private final ChatMessageService chatMessageService;
    private final SimpMessagingTemplate messagingTemplate;

    // REST API - Save Message
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChatMessageResponse sendMessage(
            @RequestBody ChatMessageRequest request) {

        return chatMessageService.saveMessage(request);
    }

    // REST API - Get Messages with Cursor Pagination
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public MessagePageResponse getMessages(
            @RequestParam(required = false) Long cursor) {

        return chatMessageService.getMessages(cursor);
    }

    // WebSocket - Receive and Broadcast Message
    @MessageMapping("/chat.send")
    public void handleIncomingMessage(ChatMessageRequest request) {

        ChatMessageResponse response =
                chatMessageService.saveMessage(request);

        messagingTemplate.convertAndSend(
                "/topic/messages",
                response
        );
    }
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAllMessages(
            @RequestParam String username) {

        chatMessageService.deleteAllMessages(username);
    }
}
