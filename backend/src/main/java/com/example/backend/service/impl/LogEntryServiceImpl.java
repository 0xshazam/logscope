package com.example.backend.service.impl;

import com.example.backend.dto.HourlyCountDto;
import com.example.backend.dto.LogEntryDto;
import com.example.backend.dto.LogStatsDto;
import com.example.backend.entity.LogEntry;
import com.example.backend.mapper.LogEntryMapper;
import com.example.backend.repository.LogEntryRepository;
import com.example.backend.service.LogEntryService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
//Logger log
@Slf4j
public class LogEntryServiceImpl implements LogEntryService {

    private final LogEntryRepository logEntryRepository;
    private final ObjectMapper mapper = new ObjectMapper();
    //Regex + formatter pour Nginx combined
    private static final Pattern NGINX_COMBINED = Pattern.compile(
            "(?<remoteAddr>\\S+) - (?<remoteUser>\\S+) \\[(?<timeLocal>[^\\]]+)\\] \"" +
                    "(?<request>[^\"]*)\" (?<status>\\d{3}) (?<bytes>\\d+|-) \"" +
                    "(?<referer>[^\"]*)\" \"(?<agent>[^\"]*)\""
    );

    private static final DateTimeFormatter DTF = DateTimeFormatter
            .ofPattern("dd/MMM/yyyy:HH:mm:ss Z", Locale.ENGLISH);

    private void parseNginx(LogEntry logEntry){
        Matcher m = NGINX_COMBINED.matcher(logEntry.getRawLog());
        //we check if the raw log have the nginx format
        if (!m.matches()){
            log.warn("Skipped malformed Nginx line (id={}): {}", logEntry.getLogEntryId(), logEntry.getRawLog());
            return;
        }
        //extracting the logTime
        ZonedDateTime zdt = ZonedDateTime.parse(m.group("timeLocal"), DTF);
        logEntry.setLogTime(zdt.withZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime());
        //extracting the logLevel
        int status = Integer.parseInt(m.group("status"));
        logEntry.setLogLevel(status < 300 ? "INFO" : status < 400 ? "WARN" : "ERROR");
        //serialization of the json
        //especially we're structuring the raw data so we can make the parsed data meaningful with key value pairs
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

    private void parseJsonLine(LogEntry logEntry) throws Exception{
        JsonNode node = mapper.readTree(logEntry.getRawLog());
        //extracting the logTime
        long millis = node.get("timestamp").asLong();
        LocalDateTime localDateTime = LocalDateTime.ofInstant(
                java.time.Instant.ofEpochMilli(millis),
                ZoneId.systemDefault()
        );
        logEntry.setLogTime(localDateTime);
        //same for logLevel
        logEntry.setLogLevel(node.get("level").asText());
        ((ObjectNode) node).put("message", node.get("message").asText());
        logEntry.setParsedData(node);
    }

    @Override
    @Scheduled(fixedDelay = 30_000) //each 30 seconds
    public void parseRawEntries() {
        List<LogEntry> raws = logEntryRepository.findByParsedDataIsNull();
        for (LogEntry logEntry : raws){
            try {
                if (logEntry.getSource().toLowerCase().contains("nginx")){
                    parseNginx(logEntry);
                } else {
                    parseJsonLine(logEntry);
                }
                logEntryRepository.save(logEntry);
            } catch (Exception e) {
                log.error("Erreur parsing logEntry {}: {}", logEntry.getLogEntryId(), e.getMessage());
            }
        }
    }

    @Override
    public List<LogEntryDto> findEntries(Long logFileId, String logLevel, LocalDateTime from, LocalDateTime to) {
        List<LogEntryDto> logEntryDtos;
        boolean hasLevel = logLevel != null && !logLevel.isBlank();
        boolean hasRange = (from != null && to != null);
        //we will use different methods from the repo based on the param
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
        //get level counts converting the object to map with key string and value long
        List<Object[]> rawLevel = logEntryRepository.countByLevel(logFileId);
        Map<String,Long> levelCounts = rawLevel.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0], //casting the string of logLevel
                        row -> ((Number) row[1]).longValue() //the count
                ));

        //get the hourly count and converting the object to hourly dto
        List<Object[]> rawHour = logEntryRepository.countByHour(logFileId);
        List<HourlyCountDto> hourly = rawHour.stream()
                .map(row -> new HourlyCountDto(
                        ((java.sql.Timestamp) row[0]).toLocalDateTime(),
                        ((Number) row[1]).longValue()
                ))
                .toList();

        return new LogStatsDto(levelCounts, hourly);
    }

}
