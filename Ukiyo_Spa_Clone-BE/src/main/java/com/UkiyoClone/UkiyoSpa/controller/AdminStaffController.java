package com.UkiyoClone.UkiyoSpa.controller;

import com.UkiyoClone.UkiyoSpa.dto.request.AssignServicesRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.StaffRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.StaffResponse;
import com.UkiyoClone.UkiyoSpa.service.StaffService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/staffs")
@RequiredArgsConstructor
public class AdminStaffController {

    private final StaffService staffService;

    @GetMapping
    @PreAuthorize("hasAuthority('STAFF_READ')")
    public ResponseEntity<PageResponse<StaffResponse>> getAllStaffs(
            @RequestParam(value = "pageNo", defaultValue = "0") int pageNo,
            @RequestParam(value = "pageSize", defaultValue = "5") int pageSize,
            @RequestParam(value = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(staffService.getAllStaffs(pageNo, pageSize, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_READ')")
    public ResponseEntity<StaffResponse> getStaffById(@PathVariable Long id) {
        return ResponseEntity.ok(staffService.getStaffById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('STAFF_CREATE')")
    public ResponseEntity<StaffResponse> createStaff(@Valid @RequestBody StaffRequest request) {
        return new ResponseEntity<>(staffService.createStaff(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_UPDATE')")
    public ResponseEntity<StaffResponse> updateStaff(@PathVariable Long id,@Valid @RequestBody StaffRequest request) {
        return ResponseEntity.ok(staffService.updateStaff(id, request));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasAuthority('STAFF_DELETE')")
    public ResponseEntity<String> toggleStatus(@PathVariable Long id) {
        staffService.toggleStatus(id);
        return ResponseEntity.ok("Đã thay đổi trạng thái Kỹ thuật viên thành công!");
    }

    @PutMapping("/{staffId}/services")
    @PreAuthorize("hasAuthority('STAFF_UPDATE')")
    public ResponseEntity<String> assignServicesToStaff(
            @PathVariable Long staffId,
            @RequestBody AssignServicesRequest request
    ) {
        staffService.assignServicesToStaff(staffId, request);
        return ResponseEntity.ok("Đã cập nhật chuyên môn cho nhân viên thành công!");
    }
}