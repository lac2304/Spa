package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.CustomerRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.CustomerResponse;
import com.UkiyoClone.UkiyoSpa.dto.response.PageResponse;
import com.UkiyoClone.UkiyoSpa.exception.DuplicateResourceException;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.CustomerMapper;
import com.UkiyoClone.UkiyoSpa.model.Customer;
import com.UkiyoClone.UkiyoSpa.repository.CustomerRepository;
import com.UkiyoClone.UkiyoSpa.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerProfile(String email) {
        // findByEmail đã có sẵn trong Repository của bạn
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông tin khách hàng với email: " + email));

        // Sử dụng Mapper đã bổ sung trường image như ở bước trước
        return CustomerMapper.toResponse(customer);
    }

    @Override
    @Transactional
    public CustomerResponse updateCustomerProfile(String email, CustomerRequest request) {
        // 1. Tìm khách hàng hiện tại từ Email trong Token
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng!"));

        // 2. Kiểm tra số điện thoại (Nếu khách đổi số mới, phải kiểm tra xem số đó đã có ai dùng chưa)
        if (!customer.getPhone().equals(request.phone()) && customerRepository.existsByPhone(request.phone())) {
            throw new DuplicateResourceException("Số điện thoại này đã được sử dụng bởi một tài khoản khác!");
        }

        // 3. Cập nhật các thông tin cơ bản
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setPhone(request.phone());
        customer.setImage(request.image()); // Cập nhật ảnh Base64

        // 4. Xử lý đổi mật khẩu (Nếu request có gửi password mới)
        if (request.password() != null && !request.password().isBlank()) {
            // passwordEncoder đã được inject sẵn trong class của bạn
            customer.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        // 5. Lưu và trả về kết quả qua Mapper
        return CustomerMapper.toResponse(customerRepository.save(customer));
    }


    // ADMIN
    @Override
    @Transactional(readOnly = true)
    public PageResponse<CustomerResponse> getAllCustomers(int pageNo, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<Customer> customers = customerRepository.findAll(pageable);
        List<CustomerResponse> content = customers.getContent().stream().map(CustomerMapper::toResponse).toList();

        return new PageResponse<>(content, customers.getNumber(), customers.getSize(),
                customers.getTotalElements(), customers.getTotalPages(), customers.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(Long id) {
        return customerRepository.findById(id)
                .map(CustomerMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng!"));
    }

    @Override
    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {
        if (customerRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Email này đã được sử dụng!");
        }

        Customer customer = new Customer();
        customer.setEmail(request.email());
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setPhone(request.phone());
        customer.setPasswordHash(passwordEncoder.encode(request.password()));
        customer.setImage(request.image());
        customer.setActive(true);

        return CustomerMapper.toResponse(customerRepository.save(customer));
    }

    @Override
    @Transactional
    public CustomerResponse updateCustomer(Long id, CustomerRequest request) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng!"));

        // Cập nhật Email (Cần check trùng lặp)
        if (!customer.getEmail().equals(request.email()) && customerRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Email này đã thuộc về khách hàng khác!");
        }

        customer.setEmail(request.email());
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setPhone(request.phone());
        customer.setImage(request.image());

        // Đổi pass nếu có gửi lên
        if (request.password() != null && !request.password().isBlank()) {
            customer.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        return CustomerMapper.toResponse(customerRepository.save(customer));
    }

    @Override
    @Transactional
    public void toggleStatus(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng!"));

        customer.setActive(!customer.isActive());
        customerRepository.save(customer);
    }
}