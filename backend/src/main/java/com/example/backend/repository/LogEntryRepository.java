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
    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries WHERE log_file_id = :id GROUP BY log_level",
            nativeQuery = true)
    List<Object[]> countByLevel(@Param("id") Long logFileId);

    @Query(value = "SELECT date_trunc('hour', log_timestamp) AS hour, COUNT(*) " +
            "FROM log_entries WHERE log_file_id = :id GROUP BY hour ORDER BY hour",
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

    // Sources Activity - Admin (all data)
    @Query(value = "SELECT source, date_trunc('hour', log_timestamp) as hour, COUNT(*) as count " +
            "FROM log_entries WHERE log_timestamp >= NOW() - INTERVAL '24 HOURS' " +
            "GROUP BY source, date_trunc('hour', log_timestamp) " +
            "ORDER BY hour DESC, source", nativeQuery = true)
    List<Object[]> findSourcesActivity();

    // Sources Activity - User specific
    @Query(value = "SELECT le.source, date_trunc('hour', le.log_timestamp) as hour, COUNT(*) as count " +
            "FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE lf.user_id = :userId AND le.log_timestamp >= NOW() - INTERVAL '24 HOURS' " +
            "GROUP BY le.source, date_trunc('hour', le.log_timestamp) " +
            "ORDER BY hour DESC, le.source", nativeQuery = true)
    List<Object[]> findSourcesActivityForUser(@Param("userId") Long userId);

    // Top Error Sources - Admin
    @Query(value = "SELECT source, " +
            "COUNT(CASE WHEN log_level = 'ERROR' THEN 1 END) as total_errors, " +
            "COUNT(*) as total_logs, " +
            "ROUND((COUNT(CASE WHEN log_level = 'ERROR' THEN 1 END) * 100.0 / COUNT(*)), 2) as error_rate " +
            "FROM log_entries WHERE log_timestamp >= NOW() - INTERVAL '7 DAYS' " +
            "GROUP BY source HAVING COUNT(*) > 0 " +
            "ORDER BY total_errors DESC, error_rate DESC LIMIT 10", nativeQuery = true)
    List<Object[]> findTopErrorSources();

    // Top Error Sources - User specific
    @Query(value = "SELECT le.source, " +
            "COUNT(CASE WHEN le.log_level = 'ERROR' THEN 1 END) as total_errors, " +
            "COUNT(*) as total_logs, " +
            "ROUND((COUNT(CASE WHEN le.log_level = 'ERROR' THEN 1 END) * 100.0 / COUNT(*)), 2) as error_rate " +
            "FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE lf.user_id = :userId AND le.log_timestamp >= NOW() - INTERVAL '7 DAYS' " +
            "GROUP BY le.source HAVING COUNT(*) > 0 " +
            "ORDER BY total_errors DESC, error_rate DESC LIMIT 10", nativeQuery = true)
    List<Object[]> findTopErrorSourcesForUser(@Param("userId") Long userId);

    // Error Trends - Admin
    @Query(value = "SELECT date_trunc('hour', log_timestamp) as hour, " +
            "COUNT(CASE WHEN log_level = 'ERROR' THEN 1 END) as error_count, " +
            "COUNT(*) as total_count, " +
            "ROUND((COUNT(CASE WHEN log_level = 'ERROR' THEN 1 END) * 100.0 / COUNT(*)), 2) as error_rate " +
            "FROM log_entries WHERE log_timestamp >= NOW() - INTERVAL '24 HOURS' " +
            "GROUP BY date_trunc('hour', log_timestamp) " +
            "ORDER BY hour DESC", nativeQuery = true)
    List<Object[]> findErrorTrends();

    // Error Trends - User specific
    @Query(value = "SELECT date_trunc('hour', le.log_timestamp) as hour, " +
            "COUNT(CASE WHEN le.log_level = 'ERROR' THEN 1 END) as error_count, " +
            "COUNT(*) as total_count, " +
            "ROUND((COUNT(CASE WHEN le.log_level = 'ERROR' THEN 1 END) * 100.0 / COUNT(*)), 2) as error_rate " +
            "FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE lf.user_id = :userId AND le.log_timestamp >= NOW() - INTERVAL '24 HOURS' " +
            "GROUP BY date_trunc('hour', le.log_timestamp) " +
            "ORDER BY hour DESC", nativeQuery = true)
    List<Object[]> findErrorTrendsForUser(@Param("userId") Long userId);

    // Aggregated Level Counts - Admin
    @Query(value = "SELECT log_level, COUNT(*) FROM log_entries " +
            "WHERE log_timestamp >= NOW() - INTERVAL '7 DAYS' " +
            "GROUP BY log_level", nativeQuery = true)
    List<Object[]> findAggregatedLevelCounts();

    // Aggregated Level Counts - User specific
    @Query(value = "SELECT le.log_level, COUNT(*) " +
            "FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE lf.user_id = :userId AND le.log_timestamp >= NOW() - INTERVAL '7 DAYS' " +
            "GROUP BY le.log_level", nativeQuery = true)
    List<Object[]> findAggregatedLevelCountsForUser(@Param("userId") Long userId);

    // Aggregated Hourly Counts - Admin
    @Query(value = "SELECT date_trunc('hour', log_timestamp) as hour, COUNT(*) " +
            "FROM log_entries WHERE log_timestamp >= NOW() - INTERVAL '24 HOURS' " +
            "GROUP BY date_trunc('hour', log_timestamp) " +
            "ORDER BY hour DESC", nativeQuery = true)
    List<Object[]> findAggregatedHourlyCounts();

    // Aggregated Hourly Counts - User specific
    @Query(value = "SELECT date_trunc('hour', le.log_timestamp) as hour, COUNT(*) " +
            "FROM log_entries le JOIN log_files lf ON le.log_file_id = lf.log_file_id " +
            "WHERE lf.user_id = :userId AND le.log_timestamp >= NOW() - INTERVAL '24 HOURS' " +
            "GROUP BY date_trunc('hour', le.log_timestamp) " +
            "ORDER BY hour DESC", nativeQuery = true)
    List<Object[]> findAggregatedHourlyCountsForUser(@Param("userId") Long userId);

}