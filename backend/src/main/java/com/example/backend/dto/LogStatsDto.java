package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LogStatsDto {
    private Map<String, Long> levelCounts; //{"INFO":10,"ERROR":20}
    private List<HourlyCountDto> hourlyCounts; //list of hourly counts
}
