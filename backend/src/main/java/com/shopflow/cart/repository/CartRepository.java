package com.shopflow.cart.repository;

import com.shopflow.cart.entity.Cart;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, Long> {

    // TODO F22: tim gio theo user (moi khach mot gio)
    Optional<Cart> findByUserId(Long userId);
}
