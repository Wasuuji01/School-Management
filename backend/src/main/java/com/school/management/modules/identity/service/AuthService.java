package com.school.management.modules.identity.service;

import com.school.management.common.exception.BusinessRuleException;
import com.school.management.common.exception.ResourceNotFoundException;
import com.school.management.common.exception.UnauthorizedException;
import com.school.management.modules.audit.service.AuditLogService;
import com.school.management.modules.identity.domain.Role;
import com.school.management.modules.identity.domain.User;
import com.school.management.modules.identity.domain.UserStatus;
import com.school.management.modules.identity.dto.AuthResponseDto;
import com.school.management.modules.identity.dto.LoginRequestDto;
import com.school.management.modules.identity.dto.UserResponseDto;
import com.school.management.modules.identity.repository.RoleRepository;
import com.school.management.modules.identity.repository.UserRepository;
import com.school.management.security.JwtTokenProvider;
import com.school.management.security.UserPrincipal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AuditLogService auditLogService;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider,
                       UserRepository userRepository,
                       RoleRepository roleRepository,
                       AuditLogService auditLogService) {
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public AuthResponseDto login(LoginRequestDto request, String clientIp) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getIdentifier(), request.getPassword())
            );

            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

            User user = userRepository.findById(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            if (user.getStatus() != UserStatus.ACTIVE) {
                auditLogService.logEvent(user.getId(), "LOGIN_FAILED", "USER", user.getId().toString(),
                        "FAILURE", "Account is " + user.getStatus(), clientIp);
                throw new BusinessRuleException("Account is currently " + user.getStatus() + ". Please contact administrator.");
            }

            user.setLastLoginAt(LocalDateTime.now());
            userRepository.save(user);

            Set<String> authorities = principal.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toSet());

            String token = tokenProvider.generateToken(
                    user.getUsername(),
                    user.getEmail(),
                    user.getSupabaseUid(),
                    authorities
            );

            auditLogService.logEvent(user.getId(), "LOGIN_SUCCESS", "USER", user.getId().toString(),
                    "SUCCESS", "User authenticated successfully", clientIp);

            return AuthResponseDto.builder()
                    .accessToken(token)
                    .tokenType("Bearer")
                    .expiresIn(86400L) // 24 hours
                    .user(UserResponseDto.fromEntity(user))
                    .build();

        } catch (BadCredentialsException ex) {
            auditLogService.logEvent(null, "LOGIN_FAILED", "USER", request.getIdentifier(),
                    "FAILURE", "Invalid credentials", clientIp);
            throw new UnauthorizedException("Invalid username or password");
        } catch (DisabledException ex) {
            throw new BusinessRuleException("User account is deactivated or suspended");
        }
    }

    @Transactional(readOnly = true)
    public UserResponseDto getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User is not authenticated");
        }

        String username = auth.getName();
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .or(() -> userRepository.findBySupabaseUid(username))
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found: " + username));

        return UserResponseDto.fromEntity(user);
    }

    @Transactional
    public UserResponseDto syncSupabaseUser(String supabaseUid, String email, String clientIp) {
        if (supabaseUid == null || supabaseUid.isBlank()) {
            throw new BusinessRuleException("Supabase UID cannot be empty");
        }

        User user = userRepository.findBySupabaseUid(supabaseUid)
                .or(() -> (email != null && !email.isBlank()) ? userRepository.findByEmail(email) : java.util.Optional.empty())
                .orElseGet(() -> {
                    // Auto-provision initial student/parent or invited user
                    String username = email != null ? email.split("@")[0] : "user_" + supabaseUid.substring(0, 8);
                    // Ensure username uniqueness
                    int counter = 1;
                    String candidate = username;
                    while (userRepository.existsByUsername(candidate)) {
                        candidate = username + "_" + counter++;
                    }

                    Role defaultRole = roleRepository.findByCode("ROLE_STUDENT")
                            .orElseGet(() -> roleRepository.findAll().stream().findFirst().orElse(null));

                    Set<Role> roles = new HashSet<>();
                    if (defaultRole != null) {
                        roles.add(defaultRole);
                    }

                    return User.builder()
                            .username(candidate)
                            .email(email)
                            .supabaseUid(supabaseUid)
                            .status(UserStatus.ACTIVE)
                            .roles(roles)
                            .build();
                });

        user.setSupabaseUid(supabaseUid);
        if (email != null && !email.isBlank() && user.getEmail() == null) {
            user.setEmail(email);
        }
        user.setLastLoginAt(LocalDateTime.now());
        User saved = userRepository.save(user);

        auditLogService.logEvent(saved.getId(), "SUPABASE_SYNC", "USER", saved.getId().toString(),
                "SUCCESS", "Synchronized Supabase Auth account", clientIp);

        return UserResponseDto.fromEntity(saved);
    }
}
