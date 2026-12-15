package com.shopflow.security.user;

import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Custom UserDetailsService for Spring Security.
 * Loads user by ID (from JWT token subject).
 *
 * TODO F01/F02: Implement when User entity and repository are created.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserDetailsServiceImpl implements UserDetailsService {

    // TODO F01/F02: Inject UserRepository
    // private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Long userId;
        try {
            userId = Long.parseLong(username);
        } catch (NumberFormatException e) {
            throw new UsernameNotFoundException("Invalid user ID format: " + username);
        }

        // TODO F01/F02: Implement when User entity exists
        /*
        return userRepository.findById(userId)
                .filter(user -> !user.isLocked() && !user.isDeleted())
                .map(user -> new UserPrincipal(
                        user.getId(),
                        List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
                ))
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userId));
        */

        // Temporary implementation for scaffold
        log.warn("UserDetailsService not fully implemented - TODO F01/F02");
        throw new BusinessException(ErrorCode.UNAUTHORIZED, "Authentication service not ready");
    }

    /**
     * Load user by ID for internal use.
     */
    @Transactional(readOnly = true)
    public UserDetails loadUserById(Long userId) {
        // TODO F01/F02: Implement
        throw new UnsupportedOperationException("TODO F01/F02: Implement loadUserById");
    }
}