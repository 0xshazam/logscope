package com.example.backend.repository;

import com.example.backend.entity.LogFile;
import com.example.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LogFileRepository extends JpaRepository<LogFile,Long> {
    List<LogFile> findByOwner(User owner);

    //related to dashboard
    @Query(value = "SELECT COUNT(f) FROM LogFile f WHERE DATE(f.uploadTime) = CURRENT_DATE", nativeQuery = true)
    Long getUploadsToday();

    @Query(value = "SELECT f FROM LogFile f WHERE f.owner.userId = :userId ORDER BY f.uploadTime DESC", nativeQuery = true)
    List<LogFile> findByUserId(@Param("userId") Long userId);

    // === USER-SCOPED ===
    @Query(value = "SELECT COUNT(*) FROM log_files f WHERE DATE(f.upload_time) = CURRENT_DATE AND f.owner_id = :userId", nativeQuery = true)
    Long getUploadsTodayForUser(@Param("userId") Long userId);
}
