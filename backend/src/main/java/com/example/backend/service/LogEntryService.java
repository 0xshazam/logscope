package com.example.backend.service;

import com.example.backend.dto.*;
import com.example.backend.entity.User;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface LogEntryService {
    //parsing process, looping on the non parsed data
    //getting logTime, structure the data and saving it to the db
    void parseRawEntries();
    List<LogEntryDto> findEntries(Long logFileId, String logLevel, LocalDateTime from, LocalDateTime to);
    LogStatsDto getStats(Long logFileId);
    DashboardStatsDto getDashboardStats();
    DashboardStatsDto getDashboardStatsForUser(String email);
    List<LogEntryDto> getRecentLogs(int limit, String level);
    List<LogEntryDto> getRecentLogsForUser(String email, int limit, String level);
    List<SourceActivityDto> getSourcesActivity();
    List<SourceActivityDto> getSourcesActivityForUser(String email);
    List<HourlyCountDto> getHourlyCountsAllSources();
    List<HourlyCountDto> getHourlyCountsAllSourcesForUser(String email);
    Map<String, Long> getLevelCounts(User user);
}