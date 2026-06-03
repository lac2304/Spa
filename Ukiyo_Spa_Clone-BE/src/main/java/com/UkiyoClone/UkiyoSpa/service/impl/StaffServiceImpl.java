package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.AssignServicesRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.StaffRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.StaffScheduleRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.StaffResponse;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.StaffMapper;
import com.UkiyoClone.UkiyoSpa.model.*;
import com.UkiyoClone.UkiyoSpa.repository.SpaServiceRepository;
import com.UkiyoClone.UkiyoSpa.repository.StaffRepository;
import com.UkiyoClone.UkiyoSpa.service.StaffService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StaffServiceImpl implements StaffService {

    private final StaffRepository staffRepository;
    private final SpaServiceRepository spaServiceRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<StaffResponse> getAllStaffs(int pageNo, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<Staff> staffs = staffRepository.findAll(pageable);
        List<StaffResponse> content = staffs.getContent().stream().map(StaffMapper::toResponse).toList();

        return new PageResponse<>(content, staffs.getNumber(), staffs.getSize(),
                staffs.getTotalElements(), staffs.getTotalPages(), staffs.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public StaffResponse getStaffById(Long id) {
        return staffRepository.findById(id)
                .map(StaffMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Kỹ thuật viên!"));
    }

    @Override
    @Transactional
    public StaffResponse createStaff(StaffRequest request) {
        Staff staff = new Staff();
        staff.setFullName(request.fullName());
        staff.setPhone(request.phone());
        staff.setSpecialty(request.specialty());
        staff.setActive(true);
        staff.setImage(request.image());

        // Gắn và kiểm tra lịch làm việc
        validateAndAssignSchedules(staff, request.schedules());

        return StaffMapper.toResponse(staffRepository.save(staff));
    }

    @Override
    @Transactional
    public StaffResponse updateStaff(Long id, StaffRequest request) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Kỹ thuật viên!"));

        staff.setFullName(request.fullName());
        staff.setPhone(request.phone());
        staff.setSpecialty(request.specialty());
        staff.setImage(request.image());

        //  Xóa sạch lịch cũ
        staff.getSchedules().clear();

        // Nạp và kiểm tra lịch mới
        validateAndAssignSchedules(staff, request.schedules());

        return StaffMapper.toResponse(staffRepository.save(staff));
    }

    @Override
    @Transactional
    public void toggleStatus(Long id) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Kỹ thuật viên!"));
        staff.setActive(!staff.isActive());
        staffRepository.save(staff);
    }

    @Override
    @Transactional
    public void assignServicesToStaff(Long staffId, AssignServicesRequest request) {
        // Tìm nhân viên
        Staff staff = staffRepository.findById(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên!"));

        // Xóa toàn bộ chuyên môn cũ (JPA sẽ tự động delete trong bảng service_staff)
        staff.getServiceAssignments().clear();

        // Thêm chuyên môn mới vào
        if (request.serviceIds() != null && !request.serviceIds().isEmpty()) {
            for (Long serviceId : request.serviceIds()) {
                SpaService service = spaServiceRepository.findById(serviceId)
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ ID: " + serviceId));

                ServiceStaff serviceStaff = new ServiceStaff();
                // Khởi tạo khóa chính kép (Composite Key)
                serviceStaff.setId(new ServiceStaffId(serviceId, staffId));
                serviceStaff.setStaff(staff);
                serviceStaff.setSpaService(service);

                staff.getServiceAssignments().add(serviceStaff);
            }
        }

        // Lưu lại
        staffRepository.save(staff);
    }

    // ==============================================================================
    // HÀM KIỂM TRA LOGIC CA LÀM VIỆC (Giờ hành chính & Chống trùng lặp)
    // ==============================================================================
    private void validateAndAssignSchedules(Staff staff, List<StaffScheduleRequest> requests) {
        if (requests == null || requests.isEmpty()) return;

        // Nhóm các ca làm việc lại theo Thứ (MONDAY, TUESDAY...)
        Map<String, List<StaffScheduleRequest>> schedulesByDay = requests.stream()
                .collect(Collectors.groupingBy(req -> req.dayOfWeek().toUpperCase()));

        // Khung giờ chuẩn của Spa
        LocalTime morningStart = LocalTime.of(7, 0);
        LocalTime morningEnd = LocalTime.of(11, 0);
        LocalTime afternoonStart = LocalTime.of(13, 0);
        LocalTime afternoonEnd = LocalTime.of(19, 0);

        for (Map.Entry<String, List<StaffScheduleRequest>> entry : schedulesByDay.entrySet()) {
            List<StaffScheduleRequest> dailySchedules = entry.getValue();

            // Sắp xếp các ca trong cùng 1 ngày theo giờ bắt đầu tăng dần
            dailySchedules.sort(Comparator.comparing(StaffScheduleRequest::startTime));

            for (int i = 0; i < dailySchedules.size(); i++) {
                StaffScheduleRequest current = dailySchedules.get(i);
                LocalTime start = current.startTime();
                LocalTime end = current.endTime();

                // Giờ bắt đầu sau giờ kết thúc
                if (!start.isBefore(end)) {
                    throw new IllegalArgumentException("Giờ bắt đầu phải trước giờ kết thúc!");
                }

                // Ca làm việc nằm ngoài khung giờ cho phép
                boolean isMorningShift = !start.isBefore(morningStart) && !end.isAfter(morningEnd);
                boolean isAfternoonShift = !start.isBefore(afternoonStart) && !end.isAfter(afternoonEnd);

                if (!(isMorningShift || isAfternoonShift)) {
                    throw new IllegalArgumentException("Ca làm việc ngày " + current.dayOfWeek() +
                            " (" + start + " - " + end + ") không hợp lệ. Phải nằm trong khung 07:00-11:00 hoặc 13:00-19:00.");
                }

                // Ca làm việc bị đè lên nhau
                if (i > 0) {
                    StaffScheduleRequest previous = dailySchedules.get(i - 1);
                    if (start.isBefore(previous.endTime())) {
                        throw new IllegalArgumentException("Có sự trùng lặp ca làm việc trong ngày " + current.dayOfWeek() + "!");
                    }
                }

                // Vượt qua mọi bài Test -> Lưu vào Entity
                StaffSchedule schedule = new StaffSchedule();
                schedule.setStaff(staff);
                schedule.setDayOfWeek(DayOfWeek.valueOf(current.dayOfWeek().toUpperCase()));
                schedule.setStartTime(start);
                schedule.setEndTime(end);

                staff.getSchedules().add(schedule);
            }
        }
    }
}