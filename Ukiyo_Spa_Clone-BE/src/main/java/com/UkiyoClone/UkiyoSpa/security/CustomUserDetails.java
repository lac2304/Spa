package com.UkiyoClone.UkiyoSpa.security;

import com.UkiyoClone.UkiyoSpa.model.*;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Getter
public class CustomUserDetails implements UserDetails {
    private Employee employee;
    private Customer customer;

    // THÊM BIẾN NÀY: Để lưu trữ vĩnh viễn rổ quyền ngay khi vừa khởi tạo
    private Collection<? extends GrantedAuthority> authorities;

    // Constructor dành cho Employee
    public CustomUserDetails(Employee employee) {
        this.employee = employee;
        this.authorities = buildEmployeeAuthorities(employee); // Ép nạp quyền ngay lập tức
    }

    // Constructor dành cho Customer
    public CustomUserDetails(Customer customer) {
        this.customer = customer;
        this.authorities = List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER"));
    }

    // Hàm tự động duyệt và nạp quyền (Chạy an toàn vì đang ở trong Transaction)
    private Collection<? extends GrantedAuthority> buildEmployeeAuthorities(Employee employee) {
        Set<GrantedAuthority> auths = new HashSet<>();
        if (employee.getRoles() != null) {
            for (EmployeeRole employeeRole : employee.getRoles()) {
                Role role = employeeRole.getRole();
                // Nạp quyền Role
                auths.add(new SimpleGrantedAuthority(role.getName()));

                // Nạp quyền Permission con
                if (role.getRolePermissions() != null) {
                    for (RolePermission rolePermission : role.getRolePermissions()) {
                        auths.add(new SimpleGrantedAuthority(rolePermission.getPermission().getName()));
                    }
                }
            }
        }
        return auths;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return this.authorities; // Chỉ việc trả ra, không cần kết nối DB nữa
    }

    @Override
    public String getPassword() {
        return employee != null ? employee.getPasswordHash() : customer.getPasswordHash();
    }

    @Override
    public String getUsername() {
        return employee != null ? employee.getUsername() : customer.getEmail();
    }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return true; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() {
        return employee != null ? employee.isActive() : true;
    }
}