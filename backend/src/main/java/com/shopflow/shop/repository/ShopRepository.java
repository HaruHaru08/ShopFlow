package com.shopflow.shop.repository;

import com.shopflow.shop.entity.Shop;
import com.shopflow.shop.entity.ShopStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShopRepository extends JpaRepository<Shop, Long> {

    Optional<Shop> findBySlug(String slug);

    Optional<Shop> findByOwnerId(Long ownerId);

    boolean existsBySlug(String slug);

    List<Shop> findByStatus(ShopStatus status);

    Page<Shop> findByStatus(ShopStatus status, Pageable pageable);

    // TODO F05: Find by owner for my shop
    // TODO F07: Find by slug for public shop page
    // TODO F08: Admin list shops by status
}