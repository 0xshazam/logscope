package com.example.backend.controller;

import com.example.backend.dto.*;
import com.example.backend.entity.User;
import com.example.backend.repository.LogFileRepository;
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
    private final LogFileRepository logFileRepository;

    // a user reads only their own files, an admin reads all of them
    private boolean canRead(Long logFileId, Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));
        return user.getRole().getName().equals("ROLE_ADMIN")
                || logFileRepository.findByOwner(user).stream()
                .anyMatch(file -> file.getLogFileId().equals(logFileId));
    }

    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
                                    Principal principal){
        try{
            //getting the email from the JWT subject
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new IllegalStateException("User not found"));

            LogFileDto saved = logFileService.saveLogFile(file, user);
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

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLogFile(@PathVariable("id") Long logFileId, Principal principal){
        try {
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new IllegalStateException("User not found"));
            // Only admins can delete files
            if (!user.getRole().getName().equals("ROLE_ADMIN")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Only administrators can delete log files");
            }
            logFileService.deleteFile(logFileId);
            return ResponseEntity.ok()
                    .body(Map.of(
                            "message", "Log file deleted successfully",
                            "deletedFile", logFileId
                    ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting log file: " + e.getMessage());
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
            LocalDateTime to,
            Principal principal
    ) {
        if (!canRead(logFileId, principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<LogEntryDto> entries = logEntryService.findEntries(logFileId, level, from, to);
        return ResponseEntity.ok(entries);
    }

    //level distribution count each level of entries
    //hourly count the number of entries
    @GetMapping("/{id}/stats")
    public ResponseEntity<LogStatsDto> stats(@PathVariable("id") Long logFileId, Principal principal){
        if (!canRead(logFileId, principal)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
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

    @GetMapping("/analytics/activity")
    public ResponseEntity<List<SourceActivityDto>> getSourcesActivity(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (user.getRole().getName().equals("ROLE_ADMIN")) {
            return ResponseEntity.ok(logEntryService.getSourcesActivity());
        } else {
            return ResponseEntity.ok(logEntryService.getSourcesActivityForUser(user.getEmail()));
        }
    }

    @GetMapping("/analytics/aggregated-stats")
    public ResponseEntity<LogStatsDto> getAggregatedStats(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        List<HourlyCountDto> hourlyCounts;
        if (user.getRole().getName().equals("ROLE_ADMIN")) {
            hourlyCounts = logEntryService.getHourlyCountsAllSources();
        } else {
            hourlyCounts = logEntryService.getHourlyCountsAllSourcesForUser(user.getEmail());
        }

        // level counts too if needed
        Map<String, Long> levelCounts = logEntryService.getLevelCounts(user);

        LogStatsDto dto = new LogStatsDto(levelCounts, hourlyCounts);
        return ResponseEntity.ok(dto);
    }
}