package com.shopflow.system.repository;

import com.shopflow.system.entity.SystemConfig;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SystemConfigRepository extends JpaRepository<SystemConfig, Long> {

    // TODO: lay gia tri cau hinh theo key (vd order.expire.hours, return.allowed.days)
    Optional<SystemConfig> findByConfigKey(String configKey);
}
