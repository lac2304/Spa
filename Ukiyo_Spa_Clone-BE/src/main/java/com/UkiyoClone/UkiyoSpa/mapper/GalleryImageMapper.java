package com.UkiyoClone.UkiyoSpa.mapper;

import com.UkiyoClone.UkiyoSpa.dto.response.GalleryImageResponse;
import com.UkiyoClone.UkiyoSpa.model.GalleryImage;

public class GalleryImageMapper {
    public static GalleryImageResponse toResponse(GalleryImage gallery){
        return new GalleryImageResponse(
                gallery.getId(),
                gallery.getImageUrl(),
                gallery.getAltText(),
                gallery.getOrderIndex()
        );
    }
}
