package com.shopflow.account.service;

import com.shopflow.account.dto.AuthDtos;
import com.shopflow.account.dto.AddressDtos;
import com.shopflow.account.dto.ProfileDtos;
import com.shopflow.account.entity.User;
import com.shopflow.account.entity.UserAddress;
import com.shopflow.account.repository.UserRepository;
import com.shopflow.account.repository.UserAddressRepository;
import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    // TODO F01: Register new user with email/phone verification
    @Transactional
    public AuthDtos.RegisterResponse register(AuthDtos.RegisterRequest request) {
        // Check duplicate email/phone
        // Hash password
        // Save user with CUSTOMER role
        // Send verification email/SMS
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F01");
    }

    // TODO F02: Authenticate user, generate JWT tokens
    @Transactional
    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest request) {
        // Find user by email/phone
        // Verify password
        // Generate access + refresh token (JWT RS256)
        // Save refresh token hash to DB
        // Update last_login_at
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F02");
    }

    // TODO F02: Refresh access token using refresh token
    @Transactional
    public AuthDtos.RefreshResponse refresh(AuthDtos.RefreshRequest request) {
        // Validate refresh token (check hash, expiry, not revoked)
        // Rotate: revoke old, issue new pair
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F02");
    }

    // TODO F02: Logout - revoke refresh token
    @Transactional
    public void logout(AuthDtos.LogoutRequest request) {
        // Find and revoke refresh token
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F02");
    }

    // TODO F48: Get current user profile
    @Transactional(readOnly = true)
    public ProfileDtos.ProfileResponse getProfile(Long userId) {
        // Fetch user with roles
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F48");
    }

    // TODO F48: Update profile
    @Transactional
    public ProfileDtos.ProfileResponse updateProfile(Long userId, ProfileDtos.UpdateProfileRequest request) {
        // Update allowed fields
        // If phone changed, set phone_verified = false, send OTP
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F48");
    }

    // TODO F48: Change password
    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest request) {
        // Verify current password
        // Hash and save new password
        // Revoke all refresh tokens (force re-login)
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F48");
    }

    // TODO F21: List addresses
    @Transactional(readOnly = true)
    public List<AddressDtos.AddressResponse> listAddresses(Long userId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Add address
    @Transactional
    public AddressDtos.AddressResponse addAddress(Long userId, AddressDtos.AddressRequest request) {
        // If isDefault=true, unset other defaults
        // Save address
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Update address
    @Transactional
    public AddressDtos.AddressResponse updateAddress(Long userId, Long addressId, AddressDtos.AddressRequest request) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Delete address
    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Set default address
    @Transactional
    public void setDefaultAddress(Long userId, Long addressId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }
}