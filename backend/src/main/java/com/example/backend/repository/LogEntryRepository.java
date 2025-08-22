package com.example.backend.repository;

import com.example.backend.entity.LogEntry;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LogEntryRepository extends JpaRepository<LogEntry,Long> {
    List<LogEntry> findByParsedDataIsNull();
    List<LogEntry> findByLogFile_LogFileId(Long logFileId);
    List<LogEntry> findByLogFile_LogFileIdAndLogLevel(Long logFileId, String logLevel);
    List<LogEntry> findByLogFile_LogFileIdAndLogTimeBetween(Long logFileId, LocalDateTime from, LocalDateTime to);
    List<LogEntry> findByLogFile_LogFileIdAndLogLevelAndLogTimeBetween(
            Long logFileId, String logLevel, LocalDateTime from, LocalDateTime to);

    // Global dashboard queries
    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries WHERE log_file_id=:id " +
            "GROUP BY log_level", nativeQuery = true)
    List<Object[]> countByLevel(@Param("id") Long logFileId);

    @Query(value = "SELECT date_trunc('hour', log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries WHERE log_file_id=:id GROUP BY hour ORDER BY hour", nativeQuery = true)
    List<Object[]> countByHour(@Param("id") Long logFileId);

    @Query(value = "SELECT COUNT(l) FROM LogEntry l WHERE l.parsedData IS NOT NULL", nativeQuery = true)
    Long getTotalLogCount();

    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries WHERE parsed_data IS NOT NULL GROUP BY log_level", nativeQuery = true)
    List<Object[]> getAllLevelCounts();

    @Query(value = "SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL ORDER BY l.logTime DESC", nativeQuery = true)
    List<LogEntry> findRecentLogEntries(Pageable pageable);

    @Query(value = "SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL AND l.logLevel = :level ORDER BY l.logTime DESC", nativeQuery = true)
    List<LogEntry> findRecentLogEntriesByLevel(@Param("level") String level, Pageable pageable);

    // User-scoped queries - FIXED: Changed owner_id to user_id
    @Query(value = "SELECT COUNT(*) FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE lf.user_id = :userId", nativeQuery = true)
    Long getTotalLogCountForUser(@Param("userId") Long userId);

    @Query(value = "SELECT le.log_level, COUNT(*) FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId GROUP BY le.log_level", nativeQuery = true)
    List<Object[]> getAllLevelCountsForUser(@Param("userId") Long userId);

    @Query(value = "SELECT le.* FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId ORDER BY le.log_timestamp DESC LIMIT :limit", nativeQuery = true)
    List<LogEntry> findRecentLogEntriesByUser(@Param("userId") Long userId, @Param("limit") int limit);

    @Query(value = "SELECT le.* FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId AND le.log_level = :level ORDER BY le.log_timestamp DESC LIMIT :limit", nativeQuery = true)
    List<LogEntry> findRecentLogEntriesByUserAndLevel(@Param("userId") Long userId, @Param("level") String level, @Param("limit") int limit);
}