package com.shopflow.security.user;

import lombok.Getter;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

/**
 * Custom UserDetails implementation for JWT authentication.
 * Contains minimal user info needed for authorization.
 */
@Getter
public class UserPrincipal implements UserDetails {

    private final Long userId;
    private final Collection<? extends org.springframework.security.core.GrantedAuthority> authorities;

    public UserPrincipal(Long userId) {
        this(userId, Collections.emptyList());
    }

    public UserPrincipal(Long userId, Collection<? extends org.springframework.security.core.GrantedAuthority> authorities) {
        this.userId = userId;
        this.authorities = authorities;
    }

    @Override
    public Collection<? extends org.springframework.security.core.GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return null; // Not needed for stateless JWT
    }

    @Override
    public String getUsername() {
        return userId.toString();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true; // Checked separately in service layer
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true; // Checked separately in service layer
    }
}