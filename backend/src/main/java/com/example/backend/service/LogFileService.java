package com.example.backend.service;

import com.example.backend.dto.LogFileDto;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface LogFileService {
    LogFileDto saveLogFile(MultipartFile file, String source) throws IOException;
    List<LogFileDto> getAllLogFiles();
}
