package com.example.backend.mapper;

import com.example.backend.dto.LogEntryDto;
import com.example.backend.entity.LogEntry;
import com.example.backend.entity.LogFile;

public class LogEntryMapper {
    public static LogEntryDto logEntryDto (LogEntry logEntry){
        return new LogEntryDto(logEntry.getLogEntryId(),logEntry.getLogFile().getLogFileId(),
                logEntry.getSource(),logEntry.getLogLevel(),logEntry.getLogTime(),
                logEntry.getRawLog(),logEntry.getParsedData());
    }

    public static LogEntry toLogEntry (LogEntryDto logEntryDto, LogFile logFile){
        return new LogEntry(logEntryDto.getLogEntryId(),logFile,logEntryDto.getSource(),
                logEntryDto.getLogLevel(),logEntryDto.getLogTime(),logEntryDto.getRawLog(),
                logEntryDto.getParsedData());
    }
}
