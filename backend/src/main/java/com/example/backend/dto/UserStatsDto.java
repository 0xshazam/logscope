package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class UserStatsDto {
    private LocalDateTime createdAt;
    private Long totalUploads;
    private Long totalLogs;
    private LocalDateTime lastUpload;
}