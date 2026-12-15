package com.shopflow.review.repository;

import com.shopflow.review.entity.Review;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    // TODO F53: kiem tra da danh gia chua (order_item_id duy nhat)
    Optional<Review> findByOrderItemId(Long orderItemId);

    // TODO F54: danh sach danh gia cua san pham / shop, diem trung binh (khong tinh review HIDDEN)
}
