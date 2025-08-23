package com.example.backend.dto;

import com.example.backend.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LogFileDto {
    private Long logFileId;
    private String fileName;
    private LocalDateTime uploadTime;
    private Long fileSize;
    private Long entryCount;
    private User owner;
}
