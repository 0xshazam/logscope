package com.example.backend.service;

import com.example.backend.dto.*;

import java.time.LocalDateTime;
import java.util.List;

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
    List<SourceErrorDto> getTopErrorSources();
    List<HourlyErrorDto> getErrorTrends();
    LogStatsDto getAggregatedStats(); // Aggregated stats across all log files
    List<SourceActivityDto> getSourcesActivityForUser(String email);
    List<SourceErrorDto> getTopErrorSourcesForUser(String email);
    List<HourlyErrorDto> getErrorTrendsForUser(String email);
    LogStatsDto getAggregatedStatsForUser(String email); // Aggregated stats for user's log files

}