package com.example.backend.mapper;

import com.example.backend.dto.RoleDto;
import com.example.backend.entity.Role;

public class RoleMapper {
    public static RoleDto toRoleDto (Role role){
        return new RoleDto(role.getRoleId(),role.getName());
    }

    public static Role toRole(RoleDto roleDto){
        return new Role(roleDto.getRoleId(),roleDto.getName());
    }
}
