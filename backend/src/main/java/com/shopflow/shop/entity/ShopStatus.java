package com.shopflow.shop.entity;

public enum ShopStatus {
    PENDING,      // Chờ duyệt
    APPROVED,     // Đã duyệt, hoạt động
    REJECTED,     // Bị từ chối
    SUSPENDED,    // Bị khóa tạm thời (vi phạm)
    CLOSED        // Tự đóng shop
}
