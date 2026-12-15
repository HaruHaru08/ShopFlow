package com.shopflow.shop.service;

import com.shopflow.shop.dto.ShopDtos;
import com.shopflow.shop.entity.Shop;
import com.shopflow.shop.entity.ShopDocument;
import com.shopflow.shop.entity.ShopBankAccount;
import com.shopflow.shop.entity.ShopStatus;
import com.shopflow.shop.entity.DocumentType;
import com.shopflow.shop.entity.DocumentStatus;
import com.shopflow.shop.repository.ShopRepository;
import com.shopflow.shop.repository.ShopDocumentRepository;
import com.shopflow.shop.repository.ShopBankAccountRepository;
import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ShopService {

    private final ShopRepository shopRepository;
    private final ShopDocumentRepository documentRepository;
    private final ShopBankAccountRepository bankAccountRepository;

    // TODO F05: Register new shop (owner must be CUSTOMER, becomes SELLER)
    @Transactional
    public ShopDtos.RegisterResponse register(Long ownerId, ShopDtos.RegisterRequest request) {
        // Check slug unique
        // Create shop with PENDING status
        // Create shop_document entries for required docs
        // Assign SELLER role to owner (if not already)
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F05");
    }

    // TODO F07: Get my shop (seller)
    @Transactional(readOnly = true)
    public ShopDtos.SellerShopResponse getMyShop(Long ownerId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F07");
    }

    // TODO F07: Update shop profile
    @Transactional
    public ShopDtos.SellerShopResponse updateShop(Long ownerId, ShopDtos.UpdateRequest request) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F07");
    }

    // TODO F07: Toggle vacation mode
    @Transactional
    public void toggleVacation(Long ownerId, Boolean isVacation, String message) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F07");
    }

    // TODO F06: Upload document
    @Transactional
    public ShopDtos.DocumentResponse uploadDocument(Long ownerId, ShopDtos.DocumentUploadRequest request) {
        // Verify shop ownership
        // Save document with PENDING status
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F06");
    }

    // TODO F06: List documents
    @Transactional(readOnly = true)
    public List<ShopDtos.DocumentResponse> listDocuments(Long ownerId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F06");
    }

    // TODO F06: Bank account CRUD
    @Transactional
    public ShopDtos.BankAccountResponse upsertBankAccount(Long ownerId, ShopDtos.BankAccountRequest request) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F06");
    }

    @Transactional(readOnly = true)
    public ShopDtos.BankAccountResponse getBankAccount(Long ownerId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F06");
    }

    // TODO F08: Admin list shops
    @Transactional(readOnly = true)
    public Page<ShopDtos.AdminShopListItem> listShopsForAdmin(ShopStatus status, Pageable pageable) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F08");
    }

    // TODO F08: Admin approve/reject shop
    @Transactional
    public void reviewShop(Long adminId, Long shopId, ShopDtos.AdminReviewRequest request) {
        // If APPROVE: set status=APPROVED, approved_at=now, approved_by=adminId
        // If REJECT: set status=REJECTED, rejection_reason
        // Update user roles if approved
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F08");
    }

    // TODO F18: Public shop detail
    @Transactional(readOnly = true)
    public ShopDtos.PublicShopResponse getPublicShop(String slug) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F18");
    }
}