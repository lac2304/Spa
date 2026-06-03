package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.EmployeeResponse;
import com.UkiyoClone.UkiyoSpa.model.Employee;
import com.UkiyoClone.UkiyoSpa.model.EmployeeRole;

import java.util.stream.Collectors;

public class EmployeeMapper {
    public static EmployeeResponse toResponse(Employee employee) {
        if (employee == null) return null;

        return new EmployeeResponse(
                employee.getId(),
                employee.getUsername(),
                employee.getFullName(),
                employee.isActive(),
                employee.getRoles().stream()
                        .map(er -> er.getRole().getName())
                        .collect(Collectors.toList())
        );
    }
}