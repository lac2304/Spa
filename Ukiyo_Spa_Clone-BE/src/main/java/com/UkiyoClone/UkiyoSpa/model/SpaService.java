package com.UkiyoClone.UkiyoSpa.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "spa_services")
public class SpaService extends BaseEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Nhiều-Một: Nhiều dịch vụ (Service) thuộc về một danh mục (Category).
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @JsonIgnore
    private ServiceCategory category;

    /**
     * Một-Nhiều: Một dịch vụ (Service) có nhiều tùy chọn (Option).
     *
     */
    @OneToMany(mappedBy = "service", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<ServiceOption> options = new HashSet<>();

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Lob
    @Column(name = "image_url", columnDefinition = "LONGTEXT")
    private String imageUrl; // Ảnh đại diện của dịch vụ

    @Column(name = "is_active")
    private boolean isActive;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes; // Ghi chú đặc biệt cho dịch vụ

    @OneToMany(mappedBy = "spaService", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<GalleryImage> galleryImages = new HashSet<>(); // Bộ sưu tập ảnh của dịch vụ này
}
