package com.example.backend.repository;

import com.example.backend.entity.LogFile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LogFileRepository extends JpaRepository<LogFile,Long> {
}
