package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.LoginRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.RegisterRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.AuthResponse;
import com.UkiyoClone.UkiyoSpa.exception.DuplicateResourceException;
import com.UkiyoClone.UkiyoSpa.model.Customer;
import com.UkiyoClone.UkiyoSpa.repository.CustomerRepository;
import com.UkiyoClone.UkiyoSpa.security.CustomUserDetails;
import com.UkiyoClone.UkiyoSpa.security.CustomUserDetailsService;
import com.UkiyoClone.UkiyoSpa.security.JwtService;
import com.UkiyoClone.UkiyoSpa.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final CustomerRepository customerRepository;
    private final CustomUserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Kiểm tra email và số điện thoại đã tồn tại chưa
        if (customerRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Email này đã được đăng ký!");
        }
        if (customerRepository.existsByPhone(request.phone())) {
            throw new DuplicateResourceException("Số điện thoại này đã được sử dụng!");
        }

        // Tạo Customer mới
        Customer customer = new Customer();
        customer.setEmail(request.email());
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setPhone(request.phone());
        customer.setPasswordHash(passwordEncoder.encode(request.password()));
        customer.setImage(request.image()); // Bổ sung trường ảnh Base64
        customer.setActive(true);

        customerRepository.save(customer);

        // Tạo UserDetails giả lập để JWT Service có thể tạo token ngay sau khi đăng ký
        CustomUserDetails userDetails = new CustomUserDetails(customer);
        String jwtToken = jwtService.generateToken(userDetails);

        return new AuthResponse(
                jwtToken,
                "Đăng ký khách hàng thành công!",
                customer.getEmail(),
                customer.getFirstName() + " " + customer.getLastName(),
                customer.getImage(),
                List.of("ROLE_CUSTOMER")
        );
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        // Xác thực thông tin đăng nhập
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
        );

        // Tải UserDetails (Customer hoặc Employee)
        CustomUserDetails userDetails = (CustomUserDetails) userDetailsService.loadUserByUsername(request.username());

        // Tạo Token
        String jwtToken = jwtService.generateToken(userDetails);

        // Lấy danh sách quyền (Authorities)
        List<String> authorities = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList();

        // Lấy tên hiển thị
        String fullName = userDetails.getEmployee() != null
                ? userDetails.getEmployee().getFullName()
                : userDetails.getCustomer().getFirstName() + " " + userDetails.getCustomer().getLastName();

        String image = userDetails.getCustomer() != null
                ? userDetails.getCustomer().getImage()
                : null;

        return new AuthResponse(
                jwtToken,
                "Đăng nhập thành công!",
                userDetails.getUsername(),
                fullName,
                image,
                authorities
        );
    }
}