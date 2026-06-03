package com.UkiyoClone.UkiyoSpa.service.impl;

import com.UkiyoClone.UkiyoSpa.dto.request.GalleryImageRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.GalleryImageUpdateRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.ServiceOptionRequest;
import com.UkiyoClone.UkiyoSpa.dto.request.SpaServiceRequest;
import com.UkiyoClone.UkiyoSpa.dto.response.*;
import com.UkiyoClone.UkiyoSpa.exception.ResourceNotFoundException;
import com.UkiyoClone.UkiyoSpa.mapper.SpaServiceMapper;
import com.UkiyoClone.UkiyoSpa.model.GalleryImage;
import com.UkiyoClone.UkiyoSpa.model.ServiceCategory;
import com.UkiyoClone.UkiyoSpa.model.ServiceOption;
import com.UkiyoClone.UkiyoSpa.model.SpaService;
import com.UkiyoClone.UkiyoSpa.repository.GalleryImageRepository;
import com.UkiyoClone.UkiyoSpa.repository.ServiceCategoryRepository;
import com.UkiyoClone.UkiyoSpa.repository.SpaServiceRepository;
import com.UkiyoClone.UkiyoSpa.service.SpaServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SpaServiceServiceImpl implements SpaServiceService {

    private final SpaServiceRepository spaServiceRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final GalleryImageRepository galleryImageRepository;

    // ==========================================
    // LUỒNG DÀNH CHO KHÁCH HÀNG (PUBLIC)
    // ==========================================
    @Override
    @Transactional(readOnly = true)
    public List<SpaServiceListClientResponse> getAllActiveServices() {
        return spaServiceRepository.findByIsActiveTrue().stream()
                .map(SpaServiceMapper::toClientListResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SpaServiceListClientResponse> getActiveServicesByCategory(Long categoryId) {
        List<SpaService> services = spaServiceRepository.findByCategoryIdAndIsActiveTrue(categoryId);
        return services.stream().map(SpaServiceMapper::toClientListResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SpaServiceDetailClientResponse getActiveServiceById(Long id) {
        SpaService service = spaServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ"));

        if (!service.isActive()) {
            throw new ResourceNotFoundException("Dịch vụ này hiện đang tạm ngưng phục vụ!");
        }
        return SpaServiceMapper.toClientDetailResponse(service);
    }

    // ==========================================
    // LUỒNG DÀNH CHO ADMIN
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public PageResponse<SpaServiceAdminResponse> getAllServicesForAdmin(int pageNo, int pageSize, String sortBy, String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

        Page<SpaService> services = spaServiceRepository.findAll(pageable);

        List<SpaServiceAdminResponse> content = services.getContent().stream()
                .map(SpaServiceMapper::toAdminResponse).toList();

        return new PageResponse<>(content, services.getNumber(), services.getSize(),
                services.getTotalElements(), services.getTotalPages(), services.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public SpaServiceAdminResponse getServiceByIdForAdmin(Long id) {
        SpaService service = spaServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ"));
        return SpaServiceMapper.toAdminResponse(service);
    }

    @Override
    @Transactional
    public SpaServiceAdminResponse createService(SpaServiceRequest request) {
        ServiceCategory category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));

        SpaService service = new SpaService();
        service.setName(request.name());
        service.setDescription(request.description());
        service.setImageUrl(request.imageUrl());
        service.setCategory(category);
        service.setActive(true); // Mặc định tạo ra là Đang hoạt động

        // 1. Nạp danh sách Options
        if (request.options() != null) {
            request.options().forEach(optReq -> {
                ServiceOption option = new ServiceOption();
                option.setOptionName(optReq.optionName());
                option.setDurationMinutes(optReq.durationMinutes());
                option.setPrice(optReq.price());
                option.setService(service); // Gắn khóa ngoại
                service.getOptions().add(option);
            });
        }

        // 2. Nạp danh sách Gallery Images
        if (request.gallery() != null) {
            request.gallery().forEach(galReq -> {
                GalleryImage image = new GalleryImage();
                image.setImageUrl(galReq.imageUrl());
                image.setAltText(galReq.altText());
                image.setOrderIndex(galReq.orderIndex());
                image.setSpaService(service); // Gắn khóa ngoại
                service.getGalleryImages().add(image);
            });
        }

        return SpaServiceMapper.toAdminResponse(spaServiceRepository.save(service));
    }

    @Override
    @Transactional
    public SpaServiceAdminResponse updateService(Long id, SpaServiceRequest request) {
        SpaService service = spaServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ"));
        ServiceCategory category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));

        service.setName(request.name());
        service.setDescription(request.description());
        service.setImageUrl(request.imageUrl());
        service.setCategory(category);

        // --- CẬP NHẬT OPTIONS (ĐÃ XÓA LỆNH CLEAR GÂY LỖI) ---
        if (request.options() != null) {
            // 1. Lấy danh sách ID được Frontend gửi lên
            List<Long> requestedOptionIds = request.options().stream()
                    .map(ServiceOptionRequest::id)
                    .filter(optId -> optId != null)
                    .toList();

            // 2. Xóa những option cũ không còn nằm trong request (nếu Admin thực sự bấm xóa)
            service.getOptions().removeIf(existingOption -> !requestedOptionIds.contains(existingOption.getId()));

            // 3. Cập nhật hoặc Thêm mới
            for (ServiceOptionRequest optReq : request.options()) {
                if (optReq.id() != null) {
                    // CẬP NHẬT: Tìm option cũ và đổi tên/giá (Không xóa đi tạo lại)
                    service.getOptions().stream()
                            .filter(opt -> opt.getId().equals(optReq.id()))
                            .findFirst()
                            .ifPresent(existingOption -> {
                                existingOption.setOptionName(optReq.optionName());
                                existingOption.setDurationMinutes(optReq.durationMinutes());
                                existingOption.setPrice(optReq.price());
                            });
                } else {
                    // THÊM MỚI: Nếu Admin bấm "+ Thêm gói"
                    ServiceOption newOption = new ServiceOption();
                    newOption.setOptionName(optReq.optionName());
                    newOption.setDurationMinutes(optReq.durationMinutes());
                    newOption.setPrice(optReq.price());
                    newOption.setService(service);
                    service.getOptions().add(newOption);
                }
            }
        } else {
            service.getOptions().clear();
        }

        // --- CẬP NHẬT GALLERY ---
        service.getGalleryImages().clear();
        if (request.gallery() != null) {
            request.gallery().forEach(galReq -> {
                GalleryImage image = new GalleryImage();
                image.setImageUrl(galReq.imageUrl());
                image.setAltText(galReq.altText());
                image.setOrderIndex(galReq.orderIndex());
                image.setSpaService(service);
                service.getGalleryImages().add(image);
            });
        }

        return SpaServiceMapper.toAdminResponse(spaServiceRepository.save(service));
    }


    @Override
    @Transactional
    public void toggleServiceStatus(Long id) {
        SpaService service = spaServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ!"));
        service.setActive(!service.isActive());
        spaServiceRepository.save(service);
    }

    @Override
    @Transactional
    public List<GalleryImageResponse> addImagesToService(Long serviceId, List<GalleryImageRequest> requests) {
        // Tìm Service
        SpaService service = spaServiceRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ với ID: " + serviceId));

        List<GalleryImage> savedImages = new ArrayList<>();

        // Map request sang Entity và lưu
        for (GalleryImageRequest req : requests) {
            GalleryImage image = new GalleryImage();
            image.setSpaService(service); // Gắn khóa ngoại
            image.setImageUrl(req.imageUrl());
            image.setAltText(req.altText());
            image.setOrderIndex(req.orderIndex());

            savedImages.add(galleryImageRepository.save(image));
        }

        // Trả về list response
        return savedImages.stream()
                .map(img -> new GalleryImageResponse(img.getId(), img.getImageUrl(), img.getAltText(), img.getOrderIndex()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateGalleryImageInfo(Long imageId, GalleryImageUpdateRequest request) {
        GalleryImage image = galleryImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh!"));

        // Chỉ cập nhật text và thứ tự, giữ nguyên imageUrl
        image.setAltText(request.altText());
        image.setOrderIndex(request.orderIndex());

        galleryImageRepository.save(image);
    }

    @Override
    @Transactional
    public void deleteGalleryImage(Long imageId) {
        GalleryImage image = galleryImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh với ID: " + imageId));

        galleryImageRepository.delete(image);
    }
}