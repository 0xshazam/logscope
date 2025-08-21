package com.example.backend.service.impl;

import com.example.backend.dto.LogFileDto;
import com.example.backend.entity.LogEntry;
import com.example.backend.entity.LogFile;
import com.example.backend.entity.User;
import com.example.backend.mapper.LogFileMapper;
import com.example.backend.repository.LogEntryRepository;
import com.example.backend.repository.LogFileRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.LogFileService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LogFileServiceImpl implements LogFileService {

    private final LogFileRepository logFileRepository;
    private final LogEntryRepository logEntryRepository;
    private final UserRepository userRepository;

    //Sauve le LogFile et crée un LogEntry raw pour chaque ligne du fichier.
    //File is the uploaded file and source represent it's type : nginx, apache, syslog....
    @Override
    @Transactional //so if something goes wrong nothing is saved to the db, make it automatic
    public LogFileDto saveLogFile(MultipartFile file, String source, User owner){
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Le fichier est vide ou manquant");
        }
        //create and persist
        LogFile logFile = new LogFile();
        try {
            logFile.setFileName(file.getOriginalFilename());
            logFile.setOwner(owner);
            //the uploaded time will be set automatically when the file is saved to the db
            logFile = logFileRepository.save(logFile);

            //create raw lines for each log entry
            String content = new String(file.getBytes(), StandardCharsets.UTF_8);
            List<LogEntry> entries = new ArrayList<>();
            for (String line : content.split("\\r?\\n")){
                LogEntry logEntry = new LogEntry();
                logEntry.setLogFile(logFile);
                logEntry.setSource(source);
                logEntry.setRawLog(line);
                entries.add(logEntry);
                //for the logTime, logLevel and parsedData will be null till the parsing processing
                //then we save this object that will modify on it later to the db
                logEntryRepository.saveAll(entries);
            }

        } catch (IOException e){
            throw new IllegalArgumentException("Impossible de lire le fichier : " + e.getMessage(), e);
        }
        return LogFileMapper.toLogFileDto(logFile);
    }

    @Override
    @Transactional
    public List<LogFileDto> getAllLogFiles() {
        return logFileRepository.findAll().stream()
                .map(LogFileMapper::toLogFileDto).toList();
    }

    @Override
    public List<LogFileDto> getAllLogFilesForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));
        return logFileRepository.findByOwner(user)
                .stream()
                .map(LogFileMapper::toLogFileDto)
                .toList();
    }
}
