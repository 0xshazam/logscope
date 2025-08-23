package com.example.backend.mapper;

import com.example.backend.dto.LogFileDto;
import com.example.backend.entity.LogFile;

public class LogFileMapper {
    public static LogFileDto toLogFileDto (LogFile logFile, Long entryCount){
        return new LogFileDto(logFile.getLogFileId(),logFile.getFileName(),
                logFile.getUploadTime(), logFile.getFileSize(), entryCount, logFile.getOwner()
        );
    }

    public static LogFile toLogFile (LogFileDto logFileDto){
        LogFile logFile = new LogFile();
        logFile.setLogFileId(logFileDto.getLogFileId());
        logFile.setFileName(logFileDto.getFileName());
        return logFile;
    }
}
