//package com.UkiyoClone.UkiyoSpa.repository;
//
//import com.UkiyoClone.UkiyoSpa.model.ServiceStaff;
//import com.UkiyoClone.UkiyoSpa.model.ServiceStaffId;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.stereotype.Repository;
//
//import java.util.List;
//
//@Repository
//public interface ServiceStaffRepository extends JpaRepository<ServiceStaff, ServiceStaffId> {
//    // Tìm tất cả các nhân viên cho một dịch vụ
//    List<ServiceStaff> findBySpaServiceId(Long serviceId);
//
//    // Tất cả các dịch vụ của một nhân viên
//    List<ServiceStaff> findByStaffId(Long staffId);
//}
