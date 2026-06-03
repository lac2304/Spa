package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.EmployeeRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.EmployeeResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.exception.DuplicateResourceException;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.EmployeeMapper;
import com.UkiyoClone.UkiyoSpa.model.*;
import com.UkiyoClone.UkiyoSpa.repository.EmployeeRepository;
import com.UkiyoClone.UkiyoSpa.repository.RoleRepository;
import com.UkiyoClone.UkiyoSpa.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> getAllEmployees(int pageNo, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<Employee> employees = employeeRepository.findAll(pageable);
        List<EmployeeResponse> content = employees.getContent().stream().map(EmployeeMapper::toResponse).toList();

        return new PageResponse<>(content, employees.getNumber(), employees.getSize(), employees.getTotalElements(), employees.getTotalPages(), employees.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .map(EmployeeMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên!"));
    }

    @Override
    @Transactional
    public EmployeeResponse createEmployee(EmployeeRequest request) {
        if (employeeRepository.existsByUsername(request.username())) {
            throw new DuplicateResourceException("Tên đăng nhập đã tồn tại!");
        }

        Employee employee = new Employee();
        employee.setUsername(request.username());
        employee.setFullName(request.fullName());
        employee.setPasswordHash(passwordEncoder.encode(request.password()));
        employee.setActive(true);

        // Gán Role mới
        assignRoles(employee, request.roleIds());

        return EmployeeMapper.toResponse(employeeRepository.save(employee));
    }

    @Override
    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên!"));

        // Cập nhật thông tin cơ bản
        if (request.fullName() != null) {
            employee.setFullName(request.fullName());
        }

        // Chỉ đổi mật khẩu nếu khách có gửi pass mới
        if (request.password() != null && !request.password().isBlank()) {
            employee.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        // CHỈ CẬP NHẬT QUYỀN NẾU FRONTEND CÓ GỬI TRƯỜNG roleIds LÊN
        if (request.roleIds() != null) {
            List<Long> requestedRoleIds = request.roleIds();

            // Xóa những Role không còn được chọn
            employee.getRoles().removeIf(er -> {
                boolean isRemoved = !requestedRoleIds.contains(er.getRole().getId());

                // 🛡️ LỚP BẢO VỆ TỐI THƯỢNG: Không cho phép xóa quyền ROLE_ADMIN của tài khoản "admin"
                if (isRemoved && employee.getUsername().equals("admin") && er.getRole().getName().equals("ROLE_ADMIN")) {
                    return false; // Từ chối xóa
                }
                return isRemoved;
            });

            // Lấy danh sách ID Role đang có
            Set<Long> existingRoleIds = employee.getRoles().stream()
                    .map(er -> er.getRole().getId())
                    .collect(Collectors.toSet());

            // Thêm những Role mới được tích chọn
            requestedRoleIds.stream()
                    .filter(roleId -> !existingRoleIds.contains(roleId))
                    .forEach(roleId -> {
                        Role role = roleRepository.findById(roleId)
                                .orElseThrow(() -> new ResourceNotFoundException("Role ID " + roleId + " không tồn tại"));

                        EmployeeRole er = new EmployeeRole();
                        er.setEmployee(employee);
                        er.setRole(role);

                        // Gán thủ công ID để tránh lỗi Hibernate
                        er.getId().setEmployeeId(employee.getId());
                        er.getId().setRoleId(role.getId());

                        employee.getRoles().add(er);
                    });
        }

        return EmployeeMapper.toResponse(employeeRepository.save(employee));
    }

    @Override
    @Transactional
    public void toggleStatus(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên!"));

        // Không cho phép tự khóa tài khoản Admin
        if (employee.getUsername().equals("admin")) {
            throw new IllegalArgumentException("Không thể khóa tài khoản Admin tối cao!");
        }

        employee.setActive(!employee.isActive());
        employeeRepository.save(employee);
    }

    private void assignRoles(Employee employee, List<Long> roleIds) {
        if (roleIds != null) {
            roleIds.forEach(roleId -> {
                Role role = roleRepository.findById(roleId)
                        .orElseThrow(() -> new ResourceNotFoundException("Role không tồn tại"));

                EmployeeRole er = new EmployeeRole();
                er.setEmployee(employee);
                er.setRole(role);

                // QUAN TRỌNG: Gán thủ công giá trị ID vào Id Class 👇
                er.getId().setEmployeeId(employee.getId());
                er.getId().setRoleId(role.getId());

                employee.getRoles().add(er);
            });
        }
    }
}