package com.example.backend.mapper;

import com.example.backend.dto.UserDto;
import com.example.backend.dto.UserRegisterDto;
import com.example.backend.entity.Role;
import com.example.backend.entity.User;

public class UserMapper {
    public static UserDto toUserDto(User user){
        return new UserDto(user.getUserId(), user.getUsername(), user.getEmail(), RoleMapper.toRoleDto(user.getRole()), user.getCreatedAt());
    }

    public static User toUser(UserRegisterDto userRegisterDto, Role role, String hashedPassword){
        User user = new User();
        user.setUsername(userRegisterDto.getUsername());
        user.setEmail(userRegisterDto.getEmail());
        user.setPasswordHash(hashedPassword);
        user.setRole(role);
        return user;
    }
}
