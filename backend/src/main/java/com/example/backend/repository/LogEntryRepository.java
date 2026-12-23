package com.example.backend.repository;

import com.example.backend.entity.LogEntry;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LogEntryRepository extends JpaRepository<LogEntry,Long> {
    //queries for log processing
    List<LogEntry> findByParsedDataIsNull();
    List<LogEntry> findByLogFile_LogFileId(Long logFileId);
    List<LogEntry> findByLogFile_LogFileIdAndLogLevel(Long logFileId, String logLevel);
    List<LogEntry> findByLogFile_LogFileIdAndLogTimeBetween(Long logFileId, LocalDateTime from, LocalDateTime to);
    List<LogEntry> findByLogFile_LogFileIdAndLogLevelAndLogTimeBetween(
            Long logFileId, String logLevel, LocalDateTime from, LocalDateTime to);

    //stats queries for specific log file
    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries WHERE log_file_id = :id AND parsed_data IS NOT NULL GROUP BY log_level",
            nativeQuery = true)
    List<Object[]> countByLevel(@Param("id") Long logFileId);

    @Query(value = "SELECT date_trunc('hour', log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries WHERE log_file_id = :id AND parsed_data IS NOT NULL GROUP BY hour ORDER BY hour",
            nativeQuery = true)
    List<Object[]> countByHour(@Param("id") Long logFileId);

    //dashboard queries for the admin
    @Query("SELECT COUNT(l) FROM LogEntry l WHERE l.parsedData IS NOT NULL")
    Long countAllParsedEntries();

    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries " +
            "WHERE parsed_data IS NOT NULL GROUP BY log_level",
            nativeQuery = true)
    List<Object[]> countAllByLevel();

    @Query("SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL ORDER BY l.logTime DESC")
    List<LogEntry> findRecentEntries(Pageable pageable);

    @Query("SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL AND l.logLevel = :level ORDER BY l.logTime DESC")
    List<LogEntry> findRecentEntriesByLevel(@Param("level") String level, Pageable pageable);

    //dashboard queries for the specific user
    @Query("SELECT COUNT(l) FROM LogEntry l WHERE l.parsedData IS NOT NULL AND l.logFile.owner.userId = :userId")
    Long countParsedEntriesForUser(@Param("userId") Long userId);

    @Query(value = "SELECT le.log_level, COUNT(*) " +
            "FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId " +
            "GROUP BY le.log_level",
            nativeQuery = true)
    List<Object[]> countByLevelForUser(@Param("userId") Long userId);

    @Query("SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL AND l.logFile.owner.userId = :userId ORDER BY l.logTime DESC")
    List<LogEntry> findRecentEntriesForUser(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL AND l.logFile.owner.userId = :userId AND l.logLevel = :level ORDER BY l.logTime DESC")
    List<LogEntry> findRecentEntriesForUserByLevel(@Param("userId") Long userId, @Param("level") String level, Pageable pageable);

    // For admin: count logs grouped by hour (all parsed logs)
    @Query(value = "SELECT date_trunc('hour', le.log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries le " +
            "WHERE le.parsed_data IS NOT NULL " +
            "GROUP BY hour ORDER BY hour",
            nativeQuery = true)
    List<Object[]> countLogsGroupedByHour();

    // For user: count logs grouped by hour (restricted to user’s files)
    @Query(value = "SELECT date_trunc('hour', le.log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries le " +
            "JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId " +
            "GROUP BY hour ORDER BY hour",
            nativeQuery = true)
    List<Object[]> countLogsGroupedByHourForUser(@Param("userId") Long userId);

    // For admin: count logs grouped by level
    @Query(value = "SELECT le.log_level, COUNT(*) " +
            "FROM log_entries le " +
            "WHERE le.parsed_data IS NOT NULL " +
            "GROUP BY le.log_level",
            nativeQuery = true)
    List<Object[]> countLogsByLevel();

    // For user: count logs grouped by level (restricted to user’s files)
    @Query(value = "SELECT le.log_level, COUNT(*) " +
            "FROM log_entries le " +
            "JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId " +
            "GROUP BY le.log_level",
            nativeQuery = true)
    List<Object[]> countLogsByLevelForUser(@Param("userId") Long userId);

    // For admin: group by source and hour
    @Query(value = "SELECT le.source, date_trunc('hour', le.log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries le " +
            "WHERE le.parsed_data IS NOT NULL " +
            "GROUP BY le.source, hour ORDER BY hour",
            nativeQuery = true)
    List<Object[]> findSourcesActivity();

    // For user: group by source and hour, restricted to user’s files
    @Query(value = "SELECT le.source, date_trunc('hour', le.log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries le " +
            "JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE le.parsed_data IS NOT NULL AND lf.user_id = :userId " +
            "GROUP BY le.source, hour ORDER BY hour",
            nativeQuery = true)
    List<Object[]> findSourcesActivityForUser(@Param("userId") Long userId);


}