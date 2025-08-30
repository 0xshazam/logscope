package com.example.backend.repository;

import com.example.backend.entity.LogFile;
import com.example.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LogFileRepository extends JpaRepository<LogFile,Long> {
    List<LogFile> findByOwner(User owner);

    @Query("SELECT lf FROM LogFile lf JOIN FETCH lf.owner")
    List<LogFile> findAllForAdmin();

    @Query("SELECT COUNT(le) FROM LogEntry le WHERE le.logFile.logFileId = :fileId AND le.parsedData IS NOT NULL")
    Long getEntryCountByFileId(@Param("fileId") Long fileId);

    //upload today for the admin
    @Query("SELECT COUNT(f) FROM LogFile f WHERE DATE(f.uploadTime) = :today")
    Long countUploadsByDate(@Param("today") LocalDate today);
    //upload today for specific user
    @Query("SELECT COUNT(f) FROM LogFile f WHERE DATE(f.uploadTime) = :today AND f.owner.userId = :userId")
    Long countUploadsByDateAndUser(@Param("today") LocalDate today, @Param("userId") Long userId);
}