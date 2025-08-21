package com.example.backend.controller;

import com.example.backend.dto.DashboardStatsDto;
import com.example.backend.dto.LogEntryDto;
import com.example.backend.dto.LogFileDto;
import com.example.backend.dto.LogStatsDto;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.LogEntryService;
import com.example.backend.service.LogFileService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {
    private final LogFileService logFileService;
    private final LogEntryService logEntryService;
    private final UserRepository userRepository;

    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
                                    @RequestParam(value = "source", defaultValue = "nginx") String source,
                                    Principal principal){
        try{
            //getting the email from the JWT subject
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new IllegalStateException("User not found"));

            LogFileDto saved = logFileService.saveLogFile(file, source, user);
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "logFileId", saved.getLogFileId(),
                            "fileName", saved.getFileName(),
                            "uploadedAt", saved.getUploadTime()
                    ));
        } catch(IOException e){
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur lors de upload : " + e.getMessage());
        }
    }

    @GetMapping
    public  ResponseEntity<List<LogFileDto>> listLogFiles(Principal principal){
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (user.getRole().getName().equals("ROLE_ADMIN")) {
            // admin → fetch all logs
            return ResponseEntity.ok(logFileService.getAllLogFiles());
        } else {
            // normal user → fetch only their logs
            return ResponseEntity.ok(logFileService.getAllLogFilesForUser(user.getEmail()));
        }
    }

    //fetching entries
    @GetMapping("/{id}/entries")
    public ResponseEntity<List<LogEntryDto>> listEntries(
            @PathVariable("id") Long logFileId,
            @RequestParam(value = "level", required = false) String level,
            @RequestParam(value = "from", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime from,
            @RequestParam(value = "to", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime to
    ) {
        List<LogEntryDto> entries = logEntryService.findEntries(logFileId, level, from, to);
        return ResponseEntity.ok(entries);
    }

    //level distribution count each level of entries
    //hourly count the number of entries
    @GetMapping("/{id}/stats")
    public ResponseEntity<LogStatsDto> stats(@PathVariable("id") Long logFileId){
        LogStatsDto stats = logEntryService.getStats(logFileId);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (user.getRole().getName().equals("ROLE_ADMIN")) {
            return ResponseEntity.ok(logEntryService.getDashboardStats());
        } else {
            return ResponseEntity.ok(logEntryService.getDashboardStatsForUser(user.getEmail()));
        }
    }

    @GetMapping("/dashboard/recent")
    public ResponseEntity<List<LogEntryDto>> getRecentLogs(
            Principal principal,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(value = "level", required = false) String level
    ) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (user.getRole().getName().equals("ROLE_ADMIN")) {
            return ResponseEntity.ok(logEntryService.getRecentLogs(limit, level));
        } else {
            return ResponseEntity.ok(logEntryService.getRecentLogsForUser(user.getEmail(), limit, level));
        }
    }

}