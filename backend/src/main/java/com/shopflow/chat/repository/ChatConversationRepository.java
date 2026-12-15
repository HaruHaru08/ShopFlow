package com.shopflow.chat.repository;

import com.shopflow.chat.entity.ChatConversation;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {

    // TODO F56: tim hoac tao cuoc tro chuyen theo (customerId, shopId)
    Optional<ChatConversation> findByCustomerIdAndShopId(Long customerId, Long shopId);
}
