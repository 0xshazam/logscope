package com.example.backend.dto;

import com.example.backend.entity.LogFile;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LogEntryDto {
    private Long logEntryId;
    private Long logFileId;
    private String source;
    private String logLevel;
    private LocalDateTime logTime;
    private String rawLog;
    private JsonNode parsedData;
}
