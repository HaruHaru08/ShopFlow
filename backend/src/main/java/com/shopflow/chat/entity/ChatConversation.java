package com.shopflow.chat.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "chat_conversation")
public class ChatConversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F56: duy nhat theo (customer_id, shop_id); bang chat_message chua noi dung, ref_product_id, ref_order_id, read_at
    private Long customerId;
    private Long shopId;
    private Instant lastMessageAt;
}
