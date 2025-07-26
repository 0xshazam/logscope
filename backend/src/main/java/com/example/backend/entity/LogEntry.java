package com.example.backend.entity;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.Type;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "log_entries", indexes = {
        @Index(name = "idx_log_entries_timestamp", columnList = "log_timestamp DESC"),
        @Index(name = "idx_log_entries_level", columnList = "log_level"),
        @Index(name = "idx_log_entries_file_level", columnList = "log_file_id,log_level"),
        @Index(name = "idx_log_entries_source", columnList = "source")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class LogEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_entry_id")
    private Long logEntryId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "log_file_id", nullable = false)
    private LogFile logFile;

    @Column(nullable = false)
    private String source;

    @Column(name = "log_level")
    private String logLevel;

    @CreationTimestamp
    @Column(name = "log_timestamp", nullable = false)
    private LocalDateTime logTime;

    @Column(name = "raw_log", columnDefinition = "TEXT")
    private String rawLog;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "parsed_data", columnDefinition = "jsonb")
    private JsonNode parsedData;
}
