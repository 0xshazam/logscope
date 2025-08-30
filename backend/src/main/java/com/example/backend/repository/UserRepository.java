package com.example.backend.repository;

import com.example.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User,Long> {
    //fetching the user by the email
    Optional<User> findByEmail(String email);
    //user statistics
    @Query("select count(lf) from LogFile lf where lf.owner.userId = :userId")
    Long countLogFilesByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(le) FROM LogEntry le WHERE le.logFile.owner.userId = :userId")
    Long countLogEntriesByUserId(@Param("userId") Long userId);

    @Query("SELECT MAX(lf.uploadTime) FROM LogFile lf WHERE lf.owner.userId = :userId")
    LocalDateTime getLastUploadByUserId(@Param("userId") Long userId);

    // For profile updates - check uniqueness excluding current user
    @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM User u WHERE u.email = :email AND u.userId != :userId")
    Boolean existsByEmailAndUserIdNot(@Param("email") String email, @Param("userId") Long userId);

    @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM User u WHERE u.username = :username AND u.userId != :userId")
    Boolean existsByUsernameAndUserIdNot(@Param("username") String username, @Param("userId") Long userId);

    @Query("SELECT COUNT(u) FROM User u WHERE u.role.name = :roleName")
    Long countByRole_Name(@Param("roleName") String roleName);
}
