package com.example.backend.service.impl;

import com.example.backend.dto.RoleDto;
import com.example.backend.dto.UserDto;
import com.example.backend.dto.UserRegisterDto;
import com.example.backend.dto.UserStatsDto;
import com.example.backend.entity.Role;
import com.example.backend.entity.User;
import com.example.backend.mapper.RoleMapper;
import com.example.backend.mapper.UserMapper;
import com.example.backend.repository.RoleRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.UserDetailsImpl;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService,UserDetailsService {
    private final UserRepository userRepository;
    // you’ll also need PasswordEncoder and RoleRepository/UserMapper for register()
    // for register
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;


    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found"));
        return UserDetailsImpl.build(user);
    }

    // ... your other UserService methods (register, findById, etc.) go here
    @Override
    public UserDto register(UserRegisterDto dto) {
        // 1) check if email exists
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Username already taken");
        }
        // 2) fetch Role (e.g. ROLE_USER)
        Role role = roleRepository.findByName("ROLE_USER")
                .orElseThrow(() -> new IllegalStateException("Default role not found"));
        // 3) build entity
        User newUser = new User();
        newUser.setUsername(dto.getUsername());
        newUser.setEmail(dto.getEmail());
        newUser.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        newUser.setRole(role);
        // 4) save
        User saved = userRepository.save(newUser);
        // 5) map to DTO and return
        return UserMapper.toUserDto(saved);
    }

    @Override
    public List<UserDto> listUsers() {
        List<User> users = userRepository.findAll(Sort.by(Sort.Direction.ASC, "createdAt"));
        return users.stream()
                .map(UserMapper::toUserDto)
                .toList();
    }

    @Override
    public UserStatsDto listUserStats(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        Long totalUploads = userRepository.countLogFilesByUserId(userId);
        Long totalLogs = userRepository.countLogEntriesByUserId(userId);
        java.time.LocalDateTime lastUpload = userRepository.getLastUploadByUserId(userId);

        UserStatsDto stats = new UserStatsDto();
        stats.setCreatedAt(user.getCreatedAt());
        stats.setTotalUploads(totalUploads != null ? totalUploads : 0L);
        stats.setTotalLogs(totalLogs != null ? totalLogs : 0L);
        stats.setLastUpload(lastUpload);
        return stats;
    }

    @Override
    public List<RoleDto> listRoles() {
        List<Role> roles = roleRepository.findAll();
        return roles.stream()
                .map(RoleMapper::toRoleDto)
                .toList();
    }

    @Override
    public UserDto updateUserRole(Long userId, Long roleId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        Role newRole = roleRepository.findById(roleId)
                .orElseThrow(() -> new IllegalStateException("Role not found"));

        user.setRole(newRole);
        User updatedUser = userRepository.save(user);

        return UserMapper.toUserDto(updatedUser);
    }


}
