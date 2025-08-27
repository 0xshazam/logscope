package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HourlyErrorDto {
    private LocalDateTime hour;
    private Long errorCount;
    private Long totalCount;
    private Double errorRate;
}