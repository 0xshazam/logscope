package com.example.backend.service;

import com.example.backend.dto.RoleDto;
import com.example.backend.dto.UserDto;
import com.example.backend.dto.UserRegisterDto;
import com.example.backend.dto.UserStatsDto;

import java.util.List;

public interface UserService {
    UserDto register(UserRegisterDto dto);
    List<UserDto> listUsers();
    UserStatsDto listUserStats(Long userId);
    List<RoleDto> listRoles();
    UserDto updateUserRole(Long userId, Long roleId);
}
