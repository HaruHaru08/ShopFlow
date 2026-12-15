package com.shopflow.catalog.repository;

import com.shopflow.catalog.entity.Product;
import com.shopflow.catalog.entity.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByShopIdAndSlug(Long shopId, String slug);

    List<Product> findByShopIdAndStatus(Long shopId, ProductStatus status);

    Page<Product> findByShopIdAndStatus(Long shopId, ProductStatus status, Pageable pageable);

    Page<Product> findByCategoryIdAndStatus(Long categoryId, ProductStatus status, Pageable pageable);

    Page<Product> findByStatus(ProductStatus status, Pageable pageable);

    // TODO F10: Product search/filter for storefront (F18, F19, F20)
    // TODO F10: Seller product management
}