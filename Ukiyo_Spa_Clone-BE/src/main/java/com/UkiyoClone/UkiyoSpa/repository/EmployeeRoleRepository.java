package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.EmployeeRole;
import com.UkiyoClone.UkiyoSpa.model.EmployeeRoleId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EmployeeRoleRepository extends JpaRepository<EmployeeRole, EmployeeRoleId> {
    // Tạm thời chưa cần custom query gì ở đây, JpaRepository đã lo đủ
}