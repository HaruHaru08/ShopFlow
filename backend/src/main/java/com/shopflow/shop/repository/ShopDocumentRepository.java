package com.shopflow.shop.repository;

import com.shopflow.shop.entity.ShopDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShopDocumentRepository extends JpaRepository<ShopDocument, Long> {

    List<ShopDocument> findByShopId(Long shopId);

    // TODO F06: Document queries
}