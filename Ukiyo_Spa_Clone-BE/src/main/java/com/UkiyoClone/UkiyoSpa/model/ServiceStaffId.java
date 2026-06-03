package com.UkiyoClone.UkiyoSpa.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable //Báo cho JPA biết lớp này có thể được "nhúng" vào một Entity khác
public class ServiceStaffId implements Serializable {
    @Column(name = "service_id")
    private Long serviceId;

    @Column(name = "staff_id")
    private Long staffId;
}
