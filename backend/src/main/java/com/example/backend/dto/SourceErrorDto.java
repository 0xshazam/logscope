package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SourceErrorDto {
    private String source;
    private Long totalErrors;
    private Long totalLogs;
    private Double errorRate;
}