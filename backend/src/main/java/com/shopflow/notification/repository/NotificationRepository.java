package com.shopflow.notification.repository;

import com.shopflow.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // TODO F50: lay danh sach thong bao cua user (phan trang, loc chua doc), dem so chua doc
}
