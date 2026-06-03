package com.UkiyoClone.UkiyoSpa.component;

import com.UkiyoClone.UkiyoSpa.model.Employee;
import com.UkiyoClone.UkiyoSpa.model.EmployeeRole;
import com.UkiyoClone.UkiyoSpa.model.Role;
import com.UkiyoClone.UkiyoSpa.repository.EmployeeRepository;
import com.UkiyoClone.UkiyoSpa.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {

        // KIỂM TRA VÀ TẠO ROLE ADMIN
        Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseGet(() -> {
            Role role = new Role();
            role.setName("ROLE_ADMIN");
            role.setDescription("Quản trị viên tối cao của hệ thống");
            return roleRepository.save(role);
        });

        // Khởi tạo luôn Role Thu ngân cho tiện sau này
        Role cashierRole = roleRepository.findByName("ROLE_CASHIER").orElseGet(() -> {
            Role role = new Role();
            role.setName("ROLE_CASHIER");
            role.setDescription("Nhân viên lễ tân / Thu ngân");
            return roleRepository.save(role);
        });

        // KIỂM TRA VÀ TẠO TÀI KHOẢN ADMIN MẶC ĐỊNH
        if (!employeeRepository.existsByUsername("admin")) {
            Employee admin = new Employee();
            admin.setUsername("admin"); // Tên đăng nhập
            admin.setPasswordHash(passwordEncoder.encode("admin"));
            admin.setFullName("Super Admin");
            admin.setActive(true);

            // Cấp quyền Admin cho nhân viên này
            EmployeeRole employeeRole = new EmployeeRole();
            employeeRole.setEmployee(admin);
            employeeRole.setRole(adminRole);

            admin.getRoles().add(employeeRole);

            // Lưu xuống Database
            employeeRepository.save(admin);

            // In thông báo ra màn hình Console để Dev biết
            System.out.println("=========================================================");
            System.out.println("✅ Đã khởi tạo thành công tài khoản Admin mặc định!");
            System.out.println("👉 Username: admin");
            System.out.println("👉 Password: admin");
            System.out.println("=========================================================");
        }
    }
}
