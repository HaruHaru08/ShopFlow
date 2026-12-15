package com.shopflow.cart.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "cart")
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F22: moi khach mot gio (user_id duy nhat); bang cart_item chua (cart_id, sku_id, quantity) duy nhat theo (gio, SKU)
    private Long userId;
}
