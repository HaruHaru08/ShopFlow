package com.shopflow.notification.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "notification")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F50: thong bao trong ung dung khi co don moi / doi trang thai don (type, content, is_read)
    private Long userId;
    private String type;
    private String content;
    private boolean isRead;
    private Instant createdAt = Instant.now();
}
