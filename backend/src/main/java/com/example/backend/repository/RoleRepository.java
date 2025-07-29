package com.example.backend.repository;

import com.example.backend.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role,Long> {
    // fetch Role by its unique name, e.g. "ROLE_USER"
    Optional<Role> findByName(String name);
}
