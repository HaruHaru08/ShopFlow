package com.shopflow.account.service;

import com.shopflow.account.dto.AuthDtos;
import com.shopflow.account.dto.AddressDtos;
import com.shopflow.account.dto.ProfileDtos;
import com.shopflow.account.entity.Role;
import com.shopflow.account.entity.User;
import com.shopflow.account.entity.UserAddress;
import com.shopflow.account.repository.RoleRepository;
import com.shopflow.account.repository.UserRepository;
import com.shopflow.account.repository.UserAddressRepository;
import com.shopflow.security.oauth.GoogleTokenVerifier;
import com.shopflow.security.oauth.OauthAccount;
import com.shopflow.security.oauth.OauthAccountRepository;
import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import com.shopflow.security.jwt.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenService refreshTokenService;
    private final GoogleTokenVerifier googleTokenVerifier;
    private final OauthAccountRepository oauthAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    private static final java.util.regex.Pattern EMAIL_PATTERN =
            java.util.regex.Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final java.util.regex.Pattern PHONE_PATTERN =
            java.util.regex.Pattern.compile("^\\+?\\d{9,11}$");

    // F01: Đăng ký — tạo user CUSTOMER bằng email hoặc số điện thoại (không tự đăng nhập ở backend).
    @Transactional
    public AuthDtos.RegisterResponse register(AuthDtos.RegisterRequest request) {
        String email = request.getEmail() != null && !request.getEmail().trim().isEmpty()
                ? request.getEmail().trim().toLowerCase()
                : null;
        String phone = request.getPhone() != null && !request.getPhone().trim().isEmpty()
                ? request.getPhone().trim()
                : null;
        if (email == null && phone == null) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST,
                    "Vui lòng nhập email hoặc số điện thoại");
        }
        if (email != null) {
            if (!EMAIL_PATTERN.matcher(email).matches()) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Email không hợp lệ");
            }
            if (userRepository.existsByEmail(email)) {
                throw new BusinessException(ErrorCode.EMAIL_OR_PHONE_ALREADY_REGISTERED,
                        "Email đã được sử dụng");
            }
        }
        if (phone != null) {
            if (!PHONE_PATTERN.matcher(phone).matches()) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST,
                        "Số điện thoại phải gồm 9-11 chữ số (có thể bắt đầu bằng +)");
            }
            if (userRepository.existsByPhone(phone)) {
                throw new BusinessException(ErrorCode.EMAIL_OR_PHONE_ALREADY_REGISTERED,
                        "Số điện thoại đã được sử dụng");
            }
        }

        Role customer = roleRepository.findByCode("CUSTOMER")
                .orElseThrow(() -> new IllegalStateException("Thiếu role CUSTOMER trong database"));

        User user = User.builder()
                .email(email)
                .phone(phone)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .roles(Set.of(customer))
                .build();
        user = userRepository.save(user);

        // Gửi email xác thực (F50 notification - out of scope v1)
        return AuthDtos.RegisterResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .phone(user.getPhone())
                .message("Đăng ký thành công. Vui lòng đăng nhập.")
                .build();
    }

    // F02: Đăng nhập email hoặc SĐT — access token + refresh token (raw trả về cho controller set cookie)
    @Transactional
    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest request) {
        String identifier = request.getEmail().trim();
        boolean isEmail = identifier.contains("@");
        User user = (isEmail
                ? userRepository.findByEmail(identifier.toLowerCase())
                : userRepository.findByPhone(identifier))
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                        "Email/SĐT hoặc mật khẩu không đúng"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                    "Email/SĐT hoặc mật khẩu không đúng");
        }
        if (user.getStatus() == com.shopflow.account.entity.UserStatus.BANNED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản đã bị khóa");
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        UsernamePasswordAuthenticationToken auth =
                // Principal là user id: JwtTokenProvider.getAuthentication parse subject thành Long (lỗi 401 e2e nếu subject là email).
                new UsernamePasswordAuthenticationToken(String.valueOf(user.getId()), null, user.getAuthorities());
        String accessToken = tokenProvider.generateAccessToken(auth);
        long expiresIn = tokenProvider.getRemainingTtlSeconds(accessToken);

        String rawRefresh = refreshTokenService.issue(user, Boolean.TRUE.equals(request.getRememberMe()));

        return AuthDtos.LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefresh) // controller đọc để set cookie, không trả trong body
                .expiresIn(expiresIn)
                .user(toUserInfo(user))
                .build();
    }

    private static AuthDtos.UserInfo toUserInfo(User user) {
        return AuthDtos.UserInfo.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phone(user.getPhone())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .roles(user.getRoles().stream().map(Role::getCode).toList())
                .build();
    }

    // F02: Refresh — rotation + reuse-detection trong RefreshTokenService; trả body mới + raw token mới cho cookie
    public record RefreshResult(AuthDtos.RefreshResponse response, String rawNew) {
    }

    @Transactional
    public RefreshResult refresh(String rawToken) {
        RefreshTokenService.Rotated rotated = refreshTokenService.rotate(rawToken);
        // rotate() chạy trong tx REQUIRES_NEW đã commit -> user trả về detached (roles lazy),
        // nạp lại trong tx hiện tại để đọc status + roles
        User user = userRepository.findById(rotated.user().getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                        "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại"));
        // Bị ban SAU khi token đã cấp: refresh phải từ chối, không cấp access token mới
        if (user.getStatus() == com.shopflow.account.entity.UserStatus.BANNED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản đã bị khóa");
        }
        UsernamePasswordAuthenticationToken auth =
                // Principal là user id: JwtTokenProvider.getAuthentication parse subject thành Long (lỗi 401 e2e nếu subject là email).
                new UsernamePasswordAuthenticationToken(String.valueOf(user.getId()), null, user.getAuthorities());
        String accessToken = tokenProvider.generateAccessToken(auth);
        long expiresIn = tokenProvider.getRemainingTtlSeconds(accessToken);
        return new RefreshResult(AuthDtos.RefreshResponse.builder()
                .accessToken(accessToken)
                .expiresIn(expiresIn)
                .user(toUserInfo(user))
                .build(), rotated.rawNew());
    }

    // F02: Logout — thu hồi refresh token (idempotent: token lạ/đã thu hồi vẫn 200)
    @Transactional
    public void logout(String rawToken) {
        refreshTokenService.revoke(rawToken);
    }

    // F49: Google login — xác minh ID token, liên kết/tạo user, KHÔNG BAO GIỜ cấp quyền ADMIN
    @Transactional
    public AuthDtos.LoginResponse googleLogin(String provider, String idToken) {
        if (!"GOOGLE".equalsIgnoreCase(provider)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Chỉ hỗ trợ đăng nhập Google");
        }
        var payload = googleTokenVerifier.verify(idToken);
        if (!payload.emailVerified()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST,
                    "Email Google của bạn chưa được xác thực");
        }

        User user = oauthAccountRepository
                .findByProviderAndProviderUserId("GOOGLE", payload.sub())
                .map(acc -> acc.getUser())
                .or(() -> {
                    // Chưa liên kết: tìm user theo email để liên kết, không có -> tạo mới
                    User existing = userRepository.findByEmail(payload.email().toLowerCase()).orElse(null);
                    if (existing == null) {
                        Role customer = roleRepository.findByCode("CUSTOMER")
                                .orElseThrow(() -> new IllegalStateException("Thiếu role CUSTOMER"));
                        existing = userRepository.save(User.builder()
                                .email(payload.email().toLowerCase())
                                .fullName("Người dùng Google")
                                .emailVerified(true)
                                .roles(Set.of(customer))
                                .build());
                    }
                    final User linked = existing;
                    oauthAccountRepository.save(OauthAccount.builder()
                            .user(linked)
                            .provider("GOOGLE")
                            .providerUserId(payload.sub())
                            .email(payload.email())
                            .build());
                    return java.util.Optional.of(linked);
                })
                .filter(u -> u.getStatus() != com.shopflow.account.entity.UserStatus.BANNED)
                .orElseThrow(() -> new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản đã bị khóa"));

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        UsernamePasswordAuthenticationToken auth =
                // Principal là user id: JwtTokenProvider.getAuthentication parse subject thành Long (lỗi 401 e2e nếu subject là email).
                new UsernamePasswordAuthenticationToken(String.valueOf(user.getId()), null, user.getAuthorities());
        String accessToken = tokenProvider.generateAccessToken(auth);
        long expiresIn = tokenProvider.getRemainingTtlSeconds(accessToken);
        String rawRefresh = refreshTokenService.issue(user, false);

        return AuthDtos.LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefresh)
                .expiresIn(expiresIn)
                .user(toUserInfo(user))
                .build();
    }

    public static String sha256Hex(String input) {
        return RefreshTokenService.sha256Hex(input);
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