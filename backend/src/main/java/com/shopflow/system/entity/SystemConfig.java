package com.shopflow.system.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "system_config")
public class SystemConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO: cac thong so cau hinh he thong (VD thoi han tu huy don, so ngay duoc tra hang - cau hoi mo SRS 9.2)
    private String configKey;
    private String configValue;
}
