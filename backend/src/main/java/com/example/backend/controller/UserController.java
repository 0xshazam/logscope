package com.example.backend.controller;

import com.example.backend.dto.*;
import com.example.backend.entity.User;
import com.example.backend.mapper.UserMapper;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.JwtUtils;
import com.example.backend.service.impl.UserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserRepository userRepository;
    private final UserServiceImpl userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @GetMapping("/profile")
    public ResponseEntity<UserProfileDto> getProfile(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        UserProfileDto profileDto = new UserProfileDto();
        profileDto.setUserId(user.getUserId());
        profileDto.setUsername(user.getUsername());
        profileDto.setEmail(user.getEmail());
        profileDto.setRoleName(user.getRole().getName());
        profileDto.setCreatedAt(user.getCreatedAt());

        return ResponseEntity.ok(profileDto);
    }

    @GetMapping("/stats")
    public ResponseEntity<UserStatsDto> getUserStats(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        Long totalUploads = userRepository.countLogFilesByUserId(user.getUserId());
        Long totalLogs = userRepository.countLogEntriesByUserId(user.getUserId());
        LocalDateTime lastUpload = userRepository.getLastUploadByUserId(user.getUserId());

        UserStatsDto stats = new UserStatsDto();
        stats.setCreatedAt(user.getCreatedAt());
        stats.setTotalUploads(totalUploads != null ? totalUploads : 0L);
        stats.setTotalLogs(totalLogs != null ? totalLogs : 0L);
        stats.setLastUpload(lastUpload);

        return ResponseEntity.ok(stats);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody UserProfileUpdateDto dto, Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // Check username uniqueness (excluding current user)
        if (!user.getUsername().equals(dto.getUsername()) &&
                userRepository.existsByUsernameAndUserIdNot(dto.getUsername(), user.getUserId())) {
            return ResponseEntity.badRequest().body("Username already taken");
        }

        // Check email uniqueness (excluding current user)
        if (!user.getEmail().equals(dto.getEmail()) &&
                userRepository.existsByEmailAndUserIdNot(dto.getEmail(), user.getUserId())) {
            return ResponseEntity.badRequest().body("Email already taken");
        }

        // Update user
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        userRepository.save(user);

        String newToken = jwtUtils.generateToken(
                user.getUserId(),
                user.getEmail(),
                user.getUsername(),
                List.of(user.getRole().getName())
        );

        UserProfileDto responseDto = new UserProfileDto();
        responseDto.setUserId(user.getUserId());
        responseDto.setUsername(user.getUsername());
        responseDto.setEmail(user.getEmail());
        responseDto.setRoleName(user.getRole().getName());
        responseDto.setCreatedAt(user.getCreatedAt());

        return ResponseEntity.ok(Map.of(
                "user", UserMapper.toUserDto(user),
                "accessToken", newToken));
    }

    @PutMapping("/password")
    public ResponseEntity<?> changePassword(@RequestBody PasswordChangeDto dto, Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // Verify current password
        if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPasswordHash())) {
            return ResponseEntity.badRequest().body("Current password is incorrect");
        }

        // Check new passwords match
        if (!dto.getNewPassword().equals(dto.getConfirmPassword())) {
            return ResponseEntity.badRequest().body("New passwords do not match");
        }

        // Validate new password length (add more validation if needed)
//       if (dto.getNewPassword().length() < 8) {
//            return ResponseEntity.badRequest().body("Password must be at least 8 characters long");
//        }

        // Update password
        user.setPasswordHash(passwordEncoder.encode(dto.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok("Password changed successfully");
    }
}