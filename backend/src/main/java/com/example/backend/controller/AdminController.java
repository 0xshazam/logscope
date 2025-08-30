package com.example.backend.controller;

import com.example.backend.dto.UserDto;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final UserService userService;
    private final UserRepository userRepository;

    // Check if current user is admin (used for authorization)
    private boolean isAdmin(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));
        return user.getRole().getName().equals("ROLE_ADMIN");
    }

    // Get all users with their statistics
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(Principal principal) {
        if (!isAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied. Admin privileges required.");
        }
        try {
            return ResponseEntity.ok(userService.listUsers());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching users: " + e.getMessage());
        }
    }

    // Get detailed statistics for a specific user
    @GetMapping("/users/{userId}/stats")
    public ResponseEntity<?> getUserStats(@PathVariable Long userId, Principal principal) {
        if (!isAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied. Admin privileges required.");
        }

        try {
            return ResponseEntity.ok(userService.listUserStats(userId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching user stats: " + e.getMessage());
        }
    }

    // Get all available roles
    @GetMapping("/roles")
    public ResponseEntity<?> getAllRoles(Principal principal) {
        if (!isAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied. Admin privileges required.");
        }

        try {
            return ResponseEntity.ok(userService.listRoles());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching roles: " + e.getMessage());
        }
    }

    // Update user role
    @PutMapping("/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable Long userId,
            @RequestBody Map<String, Long> request,
            Principal principal) {

        if (!isAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied. Admin privileges required.");
        }

        try {
            Long newRoleId = request.get("roleId");
            if (newRoleId == null) {
                return ResponseEntity.badRequest().body("Role ID is required");
            }
            UserDto updatedUser = userService.updateUserRole(userId, newRoleId);
            return ResponseEntity.ok(Map.of(
                    "message", "User role updated successfully",
                    "user", updatedUser
            ));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error updating user role: " + e.getMessage());
        }
    }

    // Get system overview statistics
    @GetMapping("/system/stats")
    public ResponseEntity<?> getSystemStats(Principal principal) {
        if (!isAdmin(principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied. Admin privileges required.");
        }

        try {
            Long totalUsers = userRepository.count();
            Long totalAdmins = userRepository.countByRole_Name("ROLE_ADMIN");
            Long totalRegularUsers = userRepository.countByRole_Name("ROLE_USER");

            return ResponseEntity.ok(Map.of(
                    "totalUsers", totalUsers,
                    "totalAdmins", totalAdmins,
                    "totalRegularUsers", totalRegularUsers
            ));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching system stats: " + e.getMessage());
        }
    }
}