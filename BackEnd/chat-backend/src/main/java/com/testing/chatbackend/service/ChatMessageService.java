package com.testing.chatbackend.service;

import com.testing.chatbackend.dto.ChatMessageMapper;
import com.testing.chatbackend.dto.ChatMessageRequest;
import com.testing.chatbackend.dto.ChatMessageResponse;
import com.testing.chatbackend.dto.MessagePageResponse;
import com.testing.chatbackend.entity.ChatMessage;
import com.testing.chatbackend.repository.ChatMessageRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatMessageService {
    private final ChatMessageRepository chatMessageRepository;
    private final ChatMessageMapper chatMessageMapper;

     public ChatMessageResponse saveMessage(ChatMessageRequest request){
         ChatMessage message = chatMessageMapper.toEntity(request);
         ChatMessage savedMessage = chatMessageRepository.save(message);
         return chatMessageMapper.toResponse(savedMessage);
    }
    public List<ChatMessageResponse> getAllMessages(){
         return chatMessageRepository.findAll()
                 .stream()
                 .map(chatMessageMapper::toResponse)
                 .toList();
    }
    public MessagePageResponse getMessages(Long cursor) {

        List<ChatMessage> messages;

        if (cursor == null) {
            messages = chatMessageRepository
                    .findTop21ByOrderByIdDesc();
        } else {
            messages = chatMessageRepository
                    .findTop21ByIdLessThanOrderByIdDesc(cursor);
        }

        boolean hasMore = messages.size() > 20;

        List<ChatMessage> pageMessages = messages.stream()
                .limit(20)
                .toList();

        List<ChatMessageResponse> response = pageMessages.stream()
                .map(chatMessageMapper::toResponse)
                .sorted(Comparator.comparing(ChatMessageResponse::id))
                .toList();

        Long nextCursor = response.isEmpty()
                ? null
                : response.get(0).id();

        return new MessagePageResponse(
                response,
                nextCursor,
                hasMore
        );
    }
    @Transactional
    public void deleteAllMessages(String username) {

        if (username == null || !username.trim().equalsIgnoreCase("Sanket")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to delete chats"
            );
        }

        chatMessageRepository.deleteAllInBatch();
    }
}
