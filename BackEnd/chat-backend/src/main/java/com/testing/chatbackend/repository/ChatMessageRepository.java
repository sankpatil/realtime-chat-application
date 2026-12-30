package com.testing.chatbackend.repository;

import com.testing.chatbackend.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
List<ChatMessage> findTop21ByIdLessThanOrderByIdDesc(Long cursor);
    List<ChatMessage> findTop21ByOrderByIdDesc();

}
