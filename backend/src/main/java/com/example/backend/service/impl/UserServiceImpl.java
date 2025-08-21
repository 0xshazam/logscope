package com.example.backend.service.impl;

import com.example.backend.dto.UserDto;
import com.example.backend.dto.UserRegisterDto;
import com.example.backend.entity.Role;
import com.example.backend.entity.User;
import com.example.backend.mapper.UserMapper;
import com.example.backend.repository.RoleRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.UserDetailsImpl;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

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
}
