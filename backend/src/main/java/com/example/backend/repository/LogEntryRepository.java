package com.example.backend.repository;

import com.example.backend.entity.LogEntry;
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
}