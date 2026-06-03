package com.UkiyoClone.UkiyoSpa.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "service_options")
public class ServiceOption extends BaseEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Quan hệ MỚI (Nhiều-đối-Một):
     * Nhiều tùy chọn (Option) thuộc về một dịch vụ (Service).
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    @JsonIgnore
    private SpaService service;

    // Tên của tùy chọn, ví dụ: "70 phút" hoặc "Gói cơ bản"
    @Column(name = "option_name", length = 100)
    private String optionName;

    @Column(name = "duration_minutes", nullable = false)
    private int durationMinutes; // Ví dụ: 70

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price; // Ví dụ: 600000.00
}
