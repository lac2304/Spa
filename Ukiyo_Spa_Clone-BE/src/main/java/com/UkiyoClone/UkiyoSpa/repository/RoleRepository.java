package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
    // Tìm vai trò theo tên
    Optional<Role> findByName(String name);
}
