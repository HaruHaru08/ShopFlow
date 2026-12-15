package com.shopflow.commission.repository;

import com.shopflow.commission.entity.CommissionLedger;
import org.springframework.data.jpa.repository.JpaRepository;

// TODO F39: repository rieng cho CommissionRate (tim ty le hieu luc theo danh muc tai thoi diem)
public interface CommissionRateRepository extends JpaRepository<CommissionLedger, Long> {

    // TODO F39: tong phi san theo shop / theo thang cho bao cao (UC14)
}
