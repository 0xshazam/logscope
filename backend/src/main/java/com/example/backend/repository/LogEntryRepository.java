package com.example.backend.repository;

import com.example.backend.entity.LogEntry;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.awt.print.Pageable;
import java.time.LocalDateTime;
import java.util.List;

public interface LogEntryRepository extends JpaRepository<LogEntry,Long> {
    List<LogEntry> findByParsedDataIsNull();
    List<LogEntry> findByLogFile_LogFileId(Long logFileId);
    List<LogEntry> findByLogFile_LogFileIdAndLogLevel(Long logFileId, String logLevel);
    List<LogEntry> findByLogFile_LogFileIdAndLogTimeBetween(Long logFileId, LocalDateTime from, LocalDateTime to);
    List<LogEntry> findByLogFile_LogFileIdAndLogLevelAndLogTimeBetween(
            Long logFileId, String logLevel, LocalDateTime from, LocalDateTime to);
    //count entries by log level, using Object[] since native queries return raw database object arrays
    //we will cast the object later the query will return something like [["INFO",20],["ERROR",10]]
    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries WHERE log_file_id=:id " +
            "GROUP BY log_level", nativeQuery = true)
    List<Object[]> countByLevel(@Param("id") Long logFileId);
    //count entries by hour
    //this query will return something like [[TimesTamp,1],[TimesTamp,8]]
    @Query(value = "SELECT date_trunc('hour', log_timestamp) AS hour, COUNT(*)"+
            "FROM log_entries WHERE log_file_id=:id GROUP BY hour ORDER BY hour", nativeQuery = true)
    List<Object[]> countByHour(@Param("id") Long logFileId);

    @Query(value = "SELECT COUNT(l) FROM LogEntry l WHERE l.parsedData IS NOT NULL", nativeQuery = true)
    Long getTotalLogCount();

    //related to dashboard
    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries WHERE parsed_data IS NOT NULL GROUP BY log_level", nativeQuery = true)
    List<Object[]> getAllLevelCounts();

    @Query(value = "SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL ORDER BY l.logTime DESC", nativeQuery = true)
    List<LogEntry> findRecentLogEntries(Pageable pageable);

    @Query(value = "SELECT l FROM LogEntry l WHERE l.parsedData IS NOT NULL AND l.logLevel = :level ORDER BY l.logTime DESC", nativeQuery = true)
    List<LogEntry> findRecentLogEntriesByLevel(String level, Pageable pageable);

    // counts grouped by level for a specific user
    @Query(value = "SELECT COUNT(*) FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE lf.owner_id = :userId", nativeQuery = true)
    Long getTotalLogCountForUser(@Param("userId") Long userId);

    @Query(value = "SELECT le.log_level, COUNT(*) FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE le.parsed_data IS NOT NULL AND lf.owner_id = :userId GROUP BY le.log_level", nativeQuery = true)
    List<Object[]> getAllLevelCountsForUser(@Param("userId") Long userId);

    @Query(value = "SELECT le.* FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE le.parsed_data IS NOT NULL AND lf.owner_id = :userId ORDER BY le.log_timestamp DESC LIMIT :limit", nativeQuery = true)
    List<LogEntry> findRecentLogEntriesByUser(@Param("userId") Long userId, @Param("limit") PageRequest limit);

    @Query(value = "SELECT le.* FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id WHERE le.parsed_data IS NOT NULL AND lf.owner_id = :userId AND le.log_level = :level ORDER BY le.log_timestamp DESC LIMIT :limit", nativeQuery = true)
    List<LogEntry> findRecentLogEntriesByUserAndLevel(@Param("userId") Long userId, @Param("level") String level, @Param("limit") PageRequest limit);

}