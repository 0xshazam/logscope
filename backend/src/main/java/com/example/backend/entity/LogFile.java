package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "log_files")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class LogFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_file_id")
    private Long logFileId;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @CreationTimestamp
    @Column(name = "upload_timestamp", nullable = false, updatable = false)
    private LocalDateTime uploadTime;

    @Column(name = "file_size")
    private Long fileSize; //in bytes

    @OneToMany(
            mappedBy = "logFile",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    List<LogEntry> logEntries = new ArrayList<>();

    @ManyToOne(fetch=FetchType.LAZY)
    @JoinColumn(name ="user_id", nullable = false)
    User owner;
}
