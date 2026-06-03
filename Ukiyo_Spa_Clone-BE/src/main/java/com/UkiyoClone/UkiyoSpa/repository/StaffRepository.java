package com.UkiyoClone.UkiyoSpa.repository;

import com.UkiyoClone.UkiyoSpa.model.Staff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {

    // Tìm nhân viên đang hoạt động
    List<Staff> findByIsActive(boolean isActive);

    @Query("SELECT s FROM Staff s JOIN s.serviceAssignments sa WHERE s.isActive = true AND sa.spaService.id = :serviceId")
    List<Staff> findActiveStaffByServiceId(@Param("serviceId") Long serviceId);
}
