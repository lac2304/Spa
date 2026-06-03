package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.ServiceOptionResponse;
import com.UkiyoClone.UkiyoSpa.model.ServiceOption;

public class ServiceOptionMapper {
    public static ServiceOptionResponse toResponse(ServiceOption option){
        if (option == null) return null;

        return new ServiceOptionResponse(
                option.getId(),
                option.getOptionName(),
                option.getDurationMinutes(),
                option.getPrice()
        );
    }
}
