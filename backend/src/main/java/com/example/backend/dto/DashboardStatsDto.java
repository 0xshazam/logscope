package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private Long totalLogs;
    private Long errorCount;
    private Long warningCount;
    private Long infoCount;
    private Long uploadsToday;
    private String avgProcessingTime;
}