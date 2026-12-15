package com.shopflow.catalog.repository;

import com.shopflow.catalog.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findBySlug(String slug);

    List<Category> findByParentId(Long parentId);

    List<Category> findByParentIdIsNullAndIsActiveTrueOrderByDisplayOrderAsc();

    Page<Category> findByIsActiveTrue(Pageable pageable);

    // TODO F09: Category tree queries
    // TODO F39: Commission rate queries
}