package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.CustomerResponse;
import com.UkiyoClone.UkiyoSpa.model.Customer;

public class CustomerMapper {
    public static CustomerResponse toResponse(Customer customer) {
        if (customer == null) return null;

        return new CustomerResponse(
                customer.getId(),
                customer.getEmail(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getPhone(),
                customer.getImage(),
                customer.isActive()
        );
    }
}