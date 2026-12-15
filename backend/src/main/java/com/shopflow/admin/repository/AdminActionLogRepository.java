package com.shopflow.admin.repository;

import com.shopflow.admin.entity.AdminActionLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminActionLogRepository extends JpaRepository<AdminActionLog, Long> {
    // TODO F46: truy van audit log theo actor / entity / khoang thoi gian
}
