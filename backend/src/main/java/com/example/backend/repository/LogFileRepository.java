package com.example.backend.repository;

import com.example.backend.entity.LogFile;
import com.example.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LogFileRepository extends JpaRepository<LogFile,Long> {
    List<LogFile> findByOwner(User owner);

    // Global dashboard queries
    @Query(value = "SELECT COUNT(f) FROM LogFile f WHERE DATE(f.uploadTime) = CURRENT_DATE", nativeQuery = true)
    Long getUploadsToday();

    @Query(value = "SELECT COUNT(*) FROM log_files f WHERE DATE(f.upload_timestamp) = CURRENT_DATE AND f.user_id = :userId", nativeQuery = true)
    Long getUploadsTodayForUser(@Param("userId") Long userId);
}