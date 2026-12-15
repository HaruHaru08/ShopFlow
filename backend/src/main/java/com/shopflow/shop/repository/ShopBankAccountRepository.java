package com.shopflow.shop.repository;

import com.shopflow.shop.entity.ShopBankAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShopBankAccountRepository extends JpaRepository<ShopBankAccount, Long> {

    Optional<ShopBankAccount> findByShopId(Long shopId);

    // TODO F06: Bank account queries
}