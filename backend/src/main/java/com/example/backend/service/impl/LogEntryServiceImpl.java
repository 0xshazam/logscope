package com.example.backend.service.impl;

import com.example.backend.dto.*;
import com.example.backend.entity.LogEntry;
import com.example.backend.entity.User;
import com.example.backend.mapper.LogEntryMapper;
import com.example.backend.repository.LogEntryRepository;
import com.example.backend.repository.LogFileRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.LogEntryService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LogEntryServiceImpl implements LogEntryService {

    private final LogEntryRepository logEntryRepository;
    private final ObjectMapper mapper = new ObjectMapper();
    private final LogFileRepository logFileRepository;
    private final UserRepository userRepository;

    // Regex + formatter for Nginx combined
    private static final Pattern NGINX_COMBINED = Pattern.compile(
            "(?<remoteAddr>\\S+)\\s+-\\s+(?<remoteUser>\\S+)\\s+\\[(?<timeLocal>[^\\]]+)\\]\\s+\"" +
                    "(?<request>[^\"]*)\"\\s+(?<status>\\d{3})\\s+(?<bytes>\\d+|-)\\s+\"" +
                    "(?<referer>[^\"]*)\"\\s+\"(?<agent>[^\"]*)\""
    );

    // Apache Combined Log Format
    private static final Pattern APACHE_COMBINED = Pattern.compile(
            "(?<remoteAddr>\\S+)\\s+(?<logname>\\S+)\\s+(?<remoteUser>\\S+)\\s+\\[(?<timeLocal>[^\\]]+)\\]\\s+\"" +
                    "(?<request>[^\"]*)\"\\s+(?<status>\\d{3})\\s+(?<bytes>\\d+|-)\\s+\"" +
                    "(?<referer>[^\"]*)\"\\s+\"(?<agent>[^\"]*)\""
    );

    // Syslog RFC3164 format
    private static final Pattern SYSLOG_PATTERN = Pattern.compile(
            "(?<timestamp>\\w{3}\\s+\\d{1,2}\\s+\\d{2}:\\d{2}:\\d{2}) " +
                    "(?<hostname>\\S+) (?<process>\\w+)(\\[(?<pid>\\d+)\\])?: (?<message>.*)"
    );

    private static final DateTimeFormatter DTF = DateTimeFormatter
            .ofPattern("dd/MMM/yyyy:HH:mm:ss Z", Locale.ENGLISH);

    private static final DateTimeFormatter SYSLOG_DTF = DateTimeFormatter
            .ofPattern("MMM d HH:mm:ss", Locale.ENGLISH);

    private void parseNginx(LogEntry logEntry){
        Matcher m = NGINX_COMBINED.matcher(logEntry.getRawLog());
        if (!m.matches()){
            log.warn("Skipped malformed Nginx line (id={}): {}", logEntry.getLogEntryId(), logEntry.getRawLog());
            return;
        }

        ZonedDateTime zdt = ZonedDateTime.parse(m.group("timeLocal"), DTF);
        logEntry.setLogTime(zdt.withZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime());

        int status = Integer.parseInt(m.group("status"));
        logEntry.setLogLevel(status < 300 ? "INFO" : status < 400 ? "WARN" : "ERROR");

        ObjectNode data = mapper.createObjectNode()
                .put("remote_addr", m.group("remoteAddr"))
                .put("remote_user", m.group("remoteUser"))
                .put("status", status)
                .put("bytes", m.group("bytes"))
                .put("referer", m.group("referer"))
                .put("agent", m.group("agent"))
                .put("request", m.group("request"));
        logEntry.setParsedData(data);
    }

    private void parseApache(LogEntry logEntry) {
        Matcher m = APACHE_COMBINED.matcher(logEntry.getRawLog());
        if (!m.matches()) return;

        ZonedDateTime zdt = ZonedDateTime.parse(m.group("timeLocal"), DTF);
        logEntry.setLogTime(zdt.withZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime());

        int status = Integer.parseInt(m.group("status"));
        logEntry.setLogLevel(status < 300 ? "INFO" : status < 400 ? "WARN" : "ERROR");

        ObjectNode data = mapper.createObjectNode()
                .put("remote_addr", m.group("remoteAddr"))
                .put("remote_user", m.group("remoteUser"))
                .put("status", status)
                .put("bytes", m.group("bytes"))
                .put("referer", m.group("referer"))
                .put("agent", m.group("agent"))
                .put("request", m.group("request"));
        logEntry.setParsedData(data);
    }

    private void parseSyslog(LogEntry logEntry) {
        Matcher m = SYSLOG_PATTERN.matcher(logEntry.getRawLog());
        if (!m.matches()) return;
        // Parse syslog timestamp (assume current year)
        String timestamp = m.group("timestamp");
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime logTime = LocalDateTime.parse(
                now.getYear() + " " + timestamp,
                DateTimeFormatter.ofPattern("yyyy MMM d HH:mm:ss", Locale.ENGLISH)
        );
        logEntry.setLogTime(logTime);
        // Determine level from message content (basic heuristics)
        String message = m.group("message").toLowerCase();
        if (message.contains("error") || message.contains("failed") || message.contains("critical")) {
            logEntry.setLogLevel("ERROR");
        } else if (message.contains("warn") || message.contains("warning")) {
            logEntry.setLogLevel("WARN");
        } else {
            logEntry.setLogLevel("INFO");
        }

        ObjectNode data = mapper.createObjectNode()
                .put("hostname", m.group("hostname"))
                .put("process", m.group("process"))
                .put("message", m.group("message"));

        String pid = m.group("pid");
        if (pid != null) {
            data.put("pid", Integer.parseInt(pid));
        }

        logEntry.setParsedData(data);
    }

    private void parseJsonLine(LogEntry logEntry) throws Exception{
        JsonNode node = mapper.readTree(logEntry.getRawLog());
        long millis = node.get("timestamp").asLong();
        LocalDateTime localDateTime = LocalDateTime.ofInstant(
                java.time.Instant.ofEpochMilli(millis),
                ZoneId.systemDefault()
        );
        logEntry.setLogTime(localDateTime);
        logEntry.setLogLevel(node.get("level").asText());
        ((ObjectNode) node).put("message", node.get("message").asText());
        logEntry.setParsedData(node);
    }

    @Override
    @Scheduled(fixedDelay = 15_000) // each 30 seconds
    public void parseRawEntries() {
        List<LogEntry> raws = logEntryRepository.findByParsedDataIsNull();
        List<LogEntry> validEntries = new ArrayList<>();
        List<LogEntry> invalidEntries = new ArrayList<>();

        for (LogEntry logEntry : raws){
            try {
                if (detectAndParse(logEntry)) {
                    validEntries.add(logEntry);
                } else {
                    invalidEntries.add(logEntry);
                }
            } catch (Exception e) {
                log.error("Error parsing logEntry {}: {}", logEntry.getLogEntryId(), e.getMessage());
                invalidEntries.add(logEntry);
            }
        }
        // Save valid entries
        if (!validEntries.isEmpty()) {
            logEntryRepository.saveAll(validEntries);
            log.info("Parsed {} valid log entries", validEntries.size());
        }
        // Delete invalid entries (don't count toward uploads)
        if (!invalidEntries.isEmpty()) {
            logEntryRepository.deleteAll(invalidEntries);
            log.info("Removed {} invalid log entries", invalidEntries.size());
        }
    }

    private boolean detectAndParse(LogEntry logEntry) throws Exception {
        String rawLog = logEntry.getRawLog().trim();
        // 1. Check JSON format
        if (rawLog.startsWith("{")) {
            logEntry.setSource("json");
            parseJsonLine(logEntry);
            return true;
        }
        // 2. Check Nginx format
        if (NGINX_COMBINED.matcher(rawLog).matches()) {
            logEntry.setSource("nginx");
            parseNginx(logEntry);
            return true;
        }
        // 3. Check Apache format
        if (APACHE_COMBINED.matcher(rawLog).matches()) {
            logEntry.setSource("apache");
            parseApache(logEntry);
            return true;
        }
        // 4. Check Syslog format
        if (SYSLOG_PATTERN.matcher(rawLog).matches()) {
            logEntry.setSource("syslog");
            parseSyslog(logEntry);
            return true;
        }
        // Unknown format - will be deleted
        log.warn("Unknown log format, will be deleted: {}", rawLog);
        return false;
    }

    @Override
    public List<LogEntryDto> findEntries(Long logFileId, String logLevel, LocalDateTime from, LocalDateTime to) {
        List<LogEntryDto> logEntryDtos;
        boolean hasLevel = logLevel != null && !logLevel.isBlank();
        boolean hasRange = (from != null && to != null);

        if(hasLevel && hasRange){
            logEntryDtos = logEntryRepository.findByLogFile_LogFileIdAndLogLevelAndLogTimeBetween(
                    logFileId,logLevel,from,to).stream().map(LogEntryMapper::logEntryDto).toList();
        } else if (hasLevel) {
            logEntryDtos = logEntryRepository.findByLogFile_LogFileIdAndLogLevel(logFileId,logLevel)
                    .stream().map(LogEntryMapper::logEntryDto).toList();
        } else if (hasRange){
            logEntryDtos = logEntryRepository.findByLogFile_LogFileIdAndLogTimeBetween(logFileId,from,to)
                    .stream().map(LogEntryMapper::logEntryDto).toList();
        } else {
            logEntryDtos = logEntryRepository.findByLogFile_LogFileId(logFileId)
                    .stream().map(LogEntryMapper::logEntryDto).toList();
        }

        return logEntryDtos;
    }

    @Override
    public LogStatsDto getStats(Long logFileId) {
        List<Object[]> rawLevel = logEntryRepository.countByLevel(logFileId);
        Map<String,Long> levelCounts = rawLevel.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).longValue()
                ));

        List<Object[]> rawHour = logEntryRepository.countByHour(logFileId);
        List<HourlyCountDto> hourly = rawHour.stream()
                .map(row -> new HourlyCountDto(
                        ((java.sql.Timestamp) row[0]).toLocalDateTime(),
                        ((Number) row[1]).longValue()
                ))
                .toList();

        return new LogStatsDto(levelCounts, hourly);
    }

    // HELPER METHODS
    private Map<String, Long> getLevelCountsMap(List<Object[]> rawCounts) {
        Map<String, Long> levelCounts = new HashMap<>();
        for (Object[] row : rawCounts) {
            levelCounts.put((String) row[0], ((Number) row[1]).longValue());
        }
        return levelCounts;
    }

    private DashboardStatsDto buildDashboardStats(Long totalLogs, Map<String, Long> levelCounts, Long uploadsToday) {
        return new DashboardStatsDto(
                totalLogs != null ? totalLogs : 0L,
                levelCounts.getOrDefault("ERROR", 0L),
                levelCounts.getOrDefault("WARN", 0L),
                levelCounts.getOrDefault("INFO", 0L),
                uploadsToday != null ? uploadsToday : 0L,
                "2.3s" // You can calculate this properly later
        );
    }

    @Override
    public DashboardStatsDto getDashboardStats() {
        // Get basic counts
        Long totalLogs = logEntryRepository.countAllParsedEntries();

        // Get level counts
        Map<String, Long> levelCounts = getLevelCountsMap(logEntryRepository.countAllByLevel());

        // Get uploads today
        Long uploadsToday = logFileRepository.countUploadsByDate(LocalDate.now());

        return buildDashboardStats(totalLogs, levelCounts, uploadsToday);
    }

    @Override
    public DashboardStatsDto getDashboardStatsForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // Get basic counts for user
        Long totalLogs = logEntryRepository.countParsedEntriesForUser(user.getUserId());

        // Get level counts for user
        Map<String, Long> levelCounts = getLevelCountsMap(
                logEntryRepository.countByLevelForUser(user.getUserId())
        );

        // Get uploads today for user
        Long uploadsToday = logFileRepository.countUploadsByDateAndUser(LocalDate.now(), user.getUserId());

        return buildDashboardStats(totalLogs, levelCounts, uploadsToday);
    }

    @Override
    public List<LogEntryDto> getRecentLogs(int limit, String level) {
        Pageable pageRequest = PageRequest.of(0, limit);
        List<LogEntry> entries;

        if (level != null && !level.isBlank() && !level.equals("all")) {
            entries = logEntryRepository.findRecentEntriesByLevel(level.toUpperCase(), pageRequest);
        } else {
            entries = logEntryRepository.findRecentEntries(pageRequest);
        }

        return entries.stream()
                .map(LogEntryMapper::logEntryDto)
                .toList();
    }

    @Override
    public List<LogEntryDto> getRecentLogsForUser(String email, int limit, String level) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        Pageable pageRequest = PageRequest.of(0, limit);
        List<LogEntry> entries;

        if (level != null && !level.isBlank() && !level.equals("all")) {
            entries = logEntryRepository.findRecentEntriesForUserByLevel(user.getUserId(), level.toUpperCase(), pageRequest);
        } else {
            entries = logEntryRepository.findRecentEntriesForUser(user.getUserId(), pageRequest);
        }

        return entries.stream()
                .map(LogEntryMapper::logEntryDto)
                .toList();
    }

    @Override
    public List<SourceActivityDto> getSourcesActivity() {
        List<Object[]> results = logEntryRepository.findSourcesActivity();
        return results.stream()
                .map(row -> new SourceActivityDto(
                        (String) row[0],                    // source
                        ((Timestamp) row[1]).toLocalDateTime(), // hour
                        ((Number) row[2]).longValue()       // count
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<SourceActivityDto> getSourcesActivityForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        List<Object[]> results = logEntryRepository.findSourcesActivityForUser(user.getUserId());
        return results.stream()
                .map(row -> new SourceActivityDto(
                        (String) row[0],
                        ((Timestamp) row[1]).toLocalDateTime(),
                        ((Number) row[2]).longValue()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<SourceErrorDto> getTopErrorSources() {
        List<Object[]> results = logEntryRepository.findTopErrorSources();
        return results.stream()
                .map(row -> new SourceErrorDto(
                        (String) row[0],                    // source
                        ((Number) row[1]).longValue(),      // totalErrors
                        ((Number) row[2]).longValue(),      // totalLogs
                        ((Number) row[3]).doubleValue()     // errorRate
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<SourceErrorDto> getTopErrorSourcesForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        List<Object[]> results = logEntryRepository.findTopErrorSourcesForUser(user.getUserId());
        return results.stream()
                .map(row -> new SourceErrorDto(
                        (String) row[0],
                        ((Number) row[1]).longValue(),
                        ((Number) row[2]).longValue(),
                        ((Number) row[3]).doubleValue()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<HourlyErrorDto> getErrorTrends() {
        List<Object[]> results = logEntryRepository.findErrorTrends();
        return results.stream()
                .map(row -> new HourlyErrorDto(
                        ((Timestamp) row[0]).toLocalDateTime(), // hour
                        ((Number) row[1]).longValue(),          // errorCount
                        ((Number) row[2]).longValue(),          // totalCount
                        ((Number) row[3]).doubleValue()         // errorRate
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<HourlyErrorDto> getErrorTrendsForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        List<Object[]> results = logEntryRepository.findErrorTrendsForUser(user.getUserId());
        return results.stream()
                .map(row -> new HourlyErrorDto(
                        ((Timestamp) row[0]).toLocalDateTime(),
                        ((Number) row[1]).longValue(),
                        ((Number) row[2]).longValue(),
                        ((Number) row[3]).doubleValue()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public LogStatsDto getAggregatedStats() {
        // Get level counts across all log entries
        List<Object[]> levelResults = logEntryRepository.findAggregatedLevelCounts();
        Map<String, Long> levelCounts = levelResults.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).longValue()
                ));

        // Get hourly counts across all log entries
        List<Object[]> hourlyResults = logEntryRepository.findAggregatedHourlyCounts();
        List<HourlyCountDto> hourlyCounts = hourlyResults.stream()
                .map(row -> new HourlyCountDto(
                        ((Timestamp) row[0]).toLocalDateTime(),
                        ((Number) row[1]).longValue()
                ))
                .collect(Collectors.toList());

        return new LogStatsDto(levelCounts, hourlyCounts);
    }

    @Override
    public LogStatsDto getAggregatedStatsForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // Get level counts for user's log entries
        List<Object[]> levelResults = logEntryRepository.findAggregatedLevelCountsForUser(user.getUserId());
        Map<String, Long> levelCounts = levelResults.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).longValue()
                ));

        // Get hourly counts for user's log entries
        List<Object[]> hourlyResults = logEntryRepository.findAggregatedHourlyCountsForUser(user.getUserId());
        List<HourlyCountDto> hourlyCounts = hourlyResults.stream()
                .map(row -> new HourlyCountDto(
                        ((Timestamp) row[0]).toLocalDateTime(),
                        ((Number) row[1]).longValue()
                ))
                .collect(Collectors.toList());

        return new LogStatsDto(levelCounts, hourlyCounts);
    }
}