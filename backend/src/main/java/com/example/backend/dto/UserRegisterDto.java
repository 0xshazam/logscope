package com.example.backend.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class UserRegisterDto {
    private String username;
    private String email;
    private String password;
    private Long roleId;
}
