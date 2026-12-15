package com.shopflow.admin.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "admin_action_log")
public class AdminActionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F46: day du cot actor_id, actor_role, shop_id, action, entity_type, entity_id, old_value, new_value, created_at
    private Long actorId;
    private String actorRole;
    private Long shopId;
    private String action;
    private String entityType;
    private Long entityId;
    private String oldValue;
    private String newValue;
    private Instant createdAt = Instant.now();
}
