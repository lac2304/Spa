package com.UkiyoClone.UkiyoSpa.dto.request;

import java.util.List;

public record AssignServicesRequest(
        List<Long> serviceIds // Frontend sẽ gửi lên mảng [1, 2, 5]
) {}