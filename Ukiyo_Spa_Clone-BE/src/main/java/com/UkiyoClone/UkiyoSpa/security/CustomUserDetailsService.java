package com.UkiyoClone.UkiyoSpa.security;

import com.UkiyoClone.UkiyoSpa.model.Customer;
import com.UkiyoClone.UkiyoSpa.model.Employee;
import com.UkiyoClone.UkiyoSpa.repository.CustomerRepository;
import com.UkiyoClone.UkiyoSpa.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {
    private final EmployeeRepository employeeRepository;
    private final CustomerRepository customerRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        // 1. Thử tìm xem người này có phải là Nhân viên không (Tìm bằng username hoặc email)
        Optional<Employee> employeeOpt = employeeRepository.findByUsername(identifier);
        if (employeeOpt.isPresent()) {
            return new CustomUserDetails(employeeOpt.get());
        }

        // 2. Nếu không phải Nhân viên, tìm trong bảng Khách hàng
        Customer customer = customerRepository.findByEmail(identifier)
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy tài khoản với thông tin: " + identifier));

        return new CustomUserDetails(customer);
    }
}
