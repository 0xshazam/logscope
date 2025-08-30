package com.example.backend.service;

import com.example.backend.dto.LogFileDto;
import com.example.backend.entity.User;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface LogFileService {
    LogFileDto saveLogFile(MultipartFile file, User owner) throws IOException;
    List<LogFileDto> getAllLogFiles();
    List<LogFileDto> getAllLogFilesForUser(String email);
    void deleteFile(Long fileId);
}
